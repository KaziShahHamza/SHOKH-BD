// In-memory IOrderRepository implementation for API concurrency and COD tests.
// Simulates atomic stock deduction and restoration on cancellation or return.

import crypto from 'node:crypto';
import {
  DEFAULT_STORE_SETTINGS,
  type Order,
  type PhoneFlag,
  type StoreSettings,
} from '@shokh/shared';
import {
  InsufficientStockError,
  type CreateOrderInput,
  type IOrderRepository,
  type OrderListFilter,
  type PaginationParams,
  type UpdateOrderStatusInput,
  type UpdateStoreSettingsInput,
  type UpsertPhoneFlagInput,
} from '../../src/repositories';
import type { InMemoryProductRepository } from './in-memory-product.repo';

function newId(): string {
  return crypto.randomBytes(12).toString('hex');
}

export class InMemoryOrderRepository implements IOrderRepository {
  private orders = new Map<string, Order>();
  private flags = new Map<string, PhoneFlag>();
  private settings: StoreSettings = { ...DEFAULT_STORE_SETTINGS };

  constructor(private readonly productRepo: InMemoryProductRepository) {}

  async createWithAtomicStock(input: CreateOrderInput): Promise<Order> {
    for (const item of input.items) {
      const variant = this.productRepo.variants.get(item.variantId);
      if (!variant || !variant.isActive || variant.stock < item.quantity) {
        throw new InsufficientStockError(item.variantId);
      }
      variant.stock -= item.quantity;
      this.productRepo.variants.set(variant.id, variant);
    }

    const now = new Date().toISOString();
    const order: Order = {
      id: newId(),
      orderNumber: input.orderNumber,
      userId: input.userId,
      customer: input.customer,
      shippingAddress: input.shippingAddress,
      items: input.items,
      subtotal: input.subtotal,
      deliveryFee: input.deliveryFee,
      discount: input.discount,
      total: input.total,
      paymentMethod: input.paymentMethod,
      paymentStatus: 'UNPAID',
      orderStatus: 'PENDING',
      statusHistory: [{ status: 'PENDING', note: input.note, at: now }],
      createdAt: now,
      updatedAt: now,
    };
    this.orders.set(order.id, order);

    for (const item of input.items) {
      await this.productRepo.createStockMovement({
        productId: item.productId,
        variantId: item.variantId,
        delta: -item.quantity,
        reason: 'ORDER_PLACED',
        referenceId: order.id,
      });
      await this.productRepo.recalculateProductTotalStock(item.productId);
    }

    return order;
  }

  async findById(id: string) {
    return this.orders.get(id) ?? null;
  }

  async findByOrderNumber(orderNumber: string) {
    for (const o of this.orders.values()) {
      if (o.orderNumber === orderNumber) return o;
    }
    return null;
  }

  async listByUserId(userId: string, pagination: PaginationParams) {
    const items = [...this.orders.values()].filter((o) => o.userId === userId);
    return {
      items,
      total: items.length,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  async listAdmin(_filter: OrderListFilter, pagination: PaginationParams) {
    const items = [...this.orders.values()];
    return {
      items,
      total: items.length,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  async updateStatusWithStockAdjustment(
    orderId: string,
    input: UpdateOrderStatusInput,
  ): Promise<Order | null> {
    const existing = this.orders.get(orderId);
    if (!existing) return null;

    const restoring =
      !['CANCELLED', 'RETURNED'].includes(existing.orderStatus) &&
      ['CANCELLED', 'RETURNED'].includes(input.orderStatus);

    if (restoring) {
      const reason =
        input.orderStatus === 'CANCELLED'
          ? 'ORDER_CANCELLED'
          : 'ORDER_RETURNED';
      for (const item of existing.items) {
        const variant = this.productRepo.variants.get(item.variantId);
        if (variant) {
          variant.stock += item.quantity;
          this.productRepo.variants.set(variant.id, variant);
        }
        await this.productRepo.createStockMovement({
          productId: item.productId,
          variantId: item.variantId,
          delta: item.quantity,
          reason,
          referenceId: existing.id,
        });
        await this.productRepo.recalculateProductTotalStock(item.productId);
      }
    }

    const updated: Order = {
      ...existing,
      orderStatus: input.orderStatus,
      paymentStatus:
        input.orderStatus === 'DELIVERED' && existing.paymentMethod === 'COD'
          ? 'PAID'
          : (input.paymentStatus ?? existing.paymentStatus),
      trackingCode: input.trackingCode ?? existing.trackingCode,
      statusHistory: [
        ...existing.statusHistory,
        {
          status: input.orderStatus,
          note: input.note,
          at: new Date().toISOString(),
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    this.orders.set(orderId, updated);
    return updated;
  }

  async getStoreSettings() {
    return { ...this.settings };
  }

  async upsertStoreSettings(patch: UpdateStoreSettingsInput) {
    this.settings = { ...this.settings, ...patch };
    return { ...this.settings };
  }

  async findPhoneFlag(phone: string) {
    return this.flags.get(phone) ?? null;
  }

  async upsertPhoneFlag(input: UpsertPhoneFlagInput) {
    const flag: PhoneFlag = {
      id: newId(),
      ...input,
      updatedAt: new Date().toISOString(),
    };
    this.flags.set(input.phone, flag);
    return flag;
  }

  async listPhoneFlags() {
    return [...this.flags.values()];
  }
}
