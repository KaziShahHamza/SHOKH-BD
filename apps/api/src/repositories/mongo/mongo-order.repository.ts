/**
 * MongoDB implementation of IOrderRepository using Mongoose models and transactions.
 * Guarantees atomic stock deduction on order placement and restoration on cancellation/return.
 */
import type { Order, OrderStatus, PhoneFlag, StoreSettings } from '@shokh/shared';
import mongoose from 'mongoose';
import {
  OrderModel,
  PhoneFlagModel,
  ProductVariantModel,
  StockMovementModel,
  StoreSettingsModel,
} from '../../models';
import { InsufficientStockError } from '../errors';
import type { PaginatedResult, PaginationParams } from '../interfaces/common';
import type {
  CreateOrderInput,
  IOrderRepository,
  OrderListFilter,
  UpdateOrderStatusInput,
  UpdateStoreSettingsInput,
  UpsertPhoneFlagInput,
} from '../interfaces/order.repository.interface';
import { mapOrder, mapPhoneFlag, mapStoreSettings, toObjectId } from './mappers';
import { MongoProductRepository } from './mongo-product.repository';

const STOCK_RESTORING_STATUSES: ReadonlySet<OrderStatus> = new Set(['CANCELLED', 'RETURNED']);

/**
 * Mongoose-backed implementation of IOrderRepository.
 */
export class MongoOrderRepository implements IOrderRepository {
  private readonly productRepo = new MongoProductRepository();

  /**
   * Atomically decrements variant stock (`stock >= qty`) and creates the order inside a transaction.
   */
  async createWithAtomicStock(input: CreateOrderInput): Promise<Order> {
    const session = await mongoose.startSession();
    try {
      let createdOrder: Order | null = null;

      await session.withTransaction(async () => {
        const touchedProductIds = new Set<string>();

        for (const item of input.items) {
          const updatedVariant = await ProductVariantModel.findOneAndUpdate(
            {
              _id: toObjectId(item.variantId, 'variantId'),
              isActive: true,
              stock: { $gte: item.quantity },
            },
            { $inc: { stock: -item.quantity } },
            { new: true, session },
          );

          if (!updatedVariant) {
            throw new InsufficientStockError(item.variantId);
          }

          touchedProductIds.add(item.productId);
        }

        const [orderDoc] = await OrderModel.create(
          [
            {
              orderNumber: input.orderNumber,
              ...(input.userId ? { userId: toObjectId(input.userId, 'userId') } : {}),
              customer: input.customer,
              shippingAddress: input.shippingAddress,
              items: input.items.map((item) => ({
                ...item,
                productId: toObjectId(item.productId, 'productId'),
                variantId: toObjectId(item.variantId, 'variantId'),
              })),
              subtotal: input.subtotal,
              deliveryFee: input.deliveryFee,
              discount: input.discount,
              total: input.total,
              paymentMethod: input.paymentMethod,
              paymentStatus: 'UNPAID',
              orderStatus: 'PENDING',
              statusHistory: [
                {
                  status: 'PENDING',
                  ...(input.note ? { note: input.note } : {}),
                  ...(input.userId ? { updatedBy: toObjectId(input.userId, 'userId') } : {}),
                  at: new Date(),
                },
              ],
            },
          ],
          { session },
        );

        if (!orderDoc) {
          throw new Error('Failed to create order document');
        }

        await StockMovementModel.insertMany(
          input.items.map((item) => ({
            productId: toObjectId(item.productId, 'productId'),
            variantId: toObjectId(item.variantId, 'variantId'),
            delta: -item.quantity,
            reason: 'ORDER_PLACED' as const,
            referenceId: orderDoc._id.toString(),
          })),
          { session },
        );

        for (const productId of touchedProductIds) {
          await this.productRepo.recalculateProductTotalStock(productId, session);
        }

        createdOrder = mapOrder(orderDoc.toObject());
      });

      if (!createdOrder) {
        throw new Error('Failed to create order');
      }
      return createdOrder;
    } finally {
      await session.endSession();
    }
  }

  async findById(id: string): Promise<Order | null> {
    const doc = await OrderModel.findById(toObjectId(id, 'orderId')).lean();
    return doc ? mapOrder(doc) : null;
  }

  async findByOrderNumber(orderNumber: string): Promise<Order | null> {
    const doc = await OrderModel.findOne({ orderNumber: orderNumber.trim() }).lean();
    return doc ? mapOrder(doc) : null;
  }

  async listByUserId(
    userId: string,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<Order>> {
    const page = Math.max(1, pagination.page);
    const limit = Math.max(1, Math.min(100, pagination.limit));
    const skip = (page - 1) * limit;
    const query = { userId: toObjectId(userId, 'userId') };

    const [docs, total] = await Promise.all([
      OrderModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      OrderModel.countDocuments(query),
    ]);

    return {
      items: docs.map(mapOrder),
      total,
      page,
      limit,
    };
  }

  async listAdmin(
    filter: OrderListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<Order>> {
    const query: Record<string, unknown> = {};

    if (filter.orderStatus) {
      query.orderStatus = filter.orderStatus;
    }
    if (filter.paymentStatus) {
      query.paymentStatus = filter.paymentStatus;
    }
    if (filter.fromDate || filter.toDate) {
      const dateQuery: Record<string, Date> = {};
      if (filter.fromDate) {
        dateQuery.$gte = filter.fromDate;
      }
      if (filter.toDate) {
        dateQuery.$lte = filter.toDate;
      }
      query.createdAt = dateQuery;
    }
    if (filter.search && filter.search.trim().length > 0) {
      const escaped = filter.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ orderNumber: regex }, { 'customer.phone': regex }, { 'customer.name': regex }];
    }

    const page = Math.max(1, pagination.page);
    const limit = Math.max(1, Math.min(100, pagination.limit));
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      OrderModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      OrderModel.countDocuments(query),
    ]);

    return {
      items: docs.map(mapOrder),
      total,
      page,
      limit,
    };
  }

  /**
   * Transitions order status, marks COD orders PAID on delivery, and restores stock on cancel/return.
   */
  async updateStatusWithStockAdjustment(
    orderId: string,
    input: UpdateOrderStatusInput,
  ): Promise<Order | null> {
    const session = await mongoose.startSession();
    try {
      let updatedOrder: Order | null = null;

      await session.withTransaction(async () => {
        const existing = await OrderModel.findById(toObjectId(orderId, 'orderId')).session(session);
        if (!existing) {
          return;
        }

        const wasRestored = STOCK_RESTORING_STATUSES.has(existing.orderStatus);
        const willRestore = STOCK_RESTORING_STATUSES.has(input.orderStatus);
        const shouldRestoreStock = !wasRestored && willRestore;

        if (shouldRestoreStock) {
          const reason = input.orderStatus === 'CANCELLED' ? 'ORDER_CANCELLED' : 'ORDER_RETURNED';
          const touchedProductIds = new Set<string>();

          for (const item of existing.items) {
            await ProductVariantModel.updateOne(
              { _id: item.variantId },
              { $inc: { stock: item.quantity } },
              { session },
            );
            touchedProductIds.add(item.productId.toString());
          }

          await StockMovementModel.insertMany(
            existing.items.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              delta: item.quantity,
              reason,
              referenceId: existing._id.toString(),
            })),
            { session },
          );

          for (const productId of touchedProductIds) {
            await this.productRepo.recalculateProductTotalStock(productId, session);
          }
        }

        existing.orderStatus = input.orderStatus;
        if (input.paymentStatus) {
          existing.paymentStatus = input.paymentStatus;
        } else if (input.orderStatus === 'DELIVERED' && existing.paymentMethod === 'COD') {
          existing.paymentStatus = 'PAID';
        }
        if (input.trackingCode !== undefined) {
          existing.trackingCode = input.trackingCode;
        }

        existing.statusHistory.push({
          status: input.orderStatus,
          note: input.note,
          updatedBy: input.updatedBy ? toObjectId(input.updatedBy, 'updatedBy') : undefined,
          at: new Date(),
        });

        await existing.save({ session });
        updatedOrder = mapOrder(existing.toObject());
      });

      return updatedOrder;
    } finally {
      await session.endSession();
    }
  }

  async getStoreSettings(): Promise<StoreSettings> {
    const doc = await StoreSettingsModel.findOneAndUpdate(
      { key: 'default' },
      { $setOnInsert: { key: 'default' } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();
    return mapStoreSettings(doc);
  }

  async upsertStoreSettings(patch: UpdateStoreSettingsInput): Promise<StoreSettings> {
    const doc = await StoreSettingsModel.findOneAndUpdate(
      { key: 'default' },
      { $set: patch, $setOnInsert: { key: 'default' } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    return mapStoreSettings(doc);
  }

  async findPhoneFlag(phone: string): Promise<PhoneFlag | null> {
    const doc = await PhoneFlagModel.findOne({ phone: phone.trim() }).lean();
    return doc ? mapPhoneFlag(doc) : null;
  }

  async upsertPhoneFlag(input: UpsertPhoneFlagInput): Promise<PhoneFlag> {
    const doc = await PhoneFlagModel.findOneAndUpdate(
      { phone: input.phone.trim() },
      {
        $set: {
          isFlagged: input.isFlagged,
          reason: input.reason,
          updatedBy: toObjectId(input.updatedBy, 'updatedBy'),
        },
      },
      { upsert: true, new: true, runValidators: true },
    ).lean();
    return mapPhoneFlag(doc);
  }

  async listPhoneFlags(): Promise<PhoneFlag[]> {
    const docs = await PhoneFlagModel.find().sort({ updatedAt: -1 }).lean();
    return docs.map(mapPhoneFlag);
  }
}
