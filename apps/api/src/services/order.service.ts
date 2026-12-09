// Order placement, COD pricing, BD delivery fee calculation, and status pipeline.
// Enforces Repository Pattern via IOrderRepository and IProductRepository.

import crypto from 'node:crypto';
import {
  getDeliveryZoneForDistrict,
  type CreateOrderInput,
  type Order,
  type OrderItem,
  type OrderStatus,
  type StoreSettings,
  type UpdateOrderStatusInput,
} from '@shokh/shared';
import {
  InsufficientStockError,
  type IOrderRepository,
  type IProductRepository,
  type OrderListFilter,
  orderRepository,
  type PaginatedResult,
  productRepository,
} from '../repositories';
import {
  BadRequestError,
  ConflictHttpError,
  ForbiddenError,
  NotFoundHttpError,
} from '../utils/http-error';
import {
  notificationService,
  type NotificationService,
} from './notification.service';

const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> =
  {
    PENDING: ['CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
    CONFIRMED: ['SHIPPED', 'DELIVERED', 'CANCELLED'],
    SHIPPED: ['DELIVERED', 'RETURNED', 'CANCELLED'],
    DELIVERED: ['RETURNED'],
    CANCELLED: [],
    RETURNED: [],
  };

function generateOrderNumber(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SHK-${year}-${suffix}`;
}

function calculateDeliveryFee(
  subtotal: number,
  district: string,
  settings: StoreSettings,
): { deliveryZone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA'; deliveryFee: number } {
  const deliveryZone = getDeliveryZoneForDistrict(district);
  if (
    settings.freeShippingThreshold !== null &&
    subtotal >= settings.freeShippingThreshold
  ) {
    return { deliveryZone, deliveryFee: 0 };
  }

  const deliveryFee =
    deliveryZone === 'INSIDE_DHAKA'
      ? settings.insideDhakaFee
      : settings.outsideDhakaFee;
  return { deliveryZone, deliveryFee };
}

// Service handling guest/user COD checkout and admin order status lifecycle.
export class OrderService {
  constructor(
    private readonly orders: IOrderRepository = orderRepository,
    private readonly products: IProductRepository = productRepository,
    private readonly notifications: NotificationService = notificationService,
  ) {}

  // --- COD Order Creation ---

  async placeOrder(input: CreateOrderInput, userId?: string): Promise<Order> {
    if (input.paymentMethod !== 'COD') {
      throw new BadRequestError(
        'Only Cash on Delivery (COD) is supported in MVP',
      );
    }

    const mergedItems = new Map<
      string,
      { productId: string; variantId: string; quantity: number }
    >();
    for (const item of input.items) {
      const existing = mergedItems.get(item.variantId);
      if (existing) {
        if (existing.productId !== item.productId) {
          throw new BadRequestError('Mismatched productId for variant');
        }
        existing.quantity += item.quantity;
      } else {
        mergedItems.set(item.variantId, { ...item });
      }
    }

    const resolvedItems: OrderItem[] = [];
    let subtotal = 0;

    for (const item of mergedItems.values()) {
      const [product, variant] = await Promise.all([
        this.products.findById(item.productId),
        this.products.findVariantById(item.variantId),
      ]);

      if (!product || product.status !== 'ACTIVE') {
        throw new NotFoundHttpError('Product is not available for purchase');
      }
      if (!variant || variant.productId !== product.id || !variant.isActive) {
        throw new NotFoundHttpError('Product variant is not available');
      }
      if (variant.stock < item.quantity) {
        throw new ConflictHttpError(
          `Insufficient stock for ${product.title} (${variant.sku})`,
        );
      }

      const unitPrice = variant.priceOverride ?? product.basePrice;
      const primaryImage =
        variant.imageUrl ??
        product.media.find((m) => m.isPrimary && m.type === 'IMAGE')?.url ??
        product.media.find((m) => m.type === 'IMAGE')?.url;

      resolvedItems.push({
        productId: product.id,
        variantId: variant.id,
        sku: variant.sku,
        title: product.title,
        attributes: variant.attributes,
        unitPrice,
        quantity: item.quantity,
        ...(primaryImage ? { imageUrl: primaryImage } : {}),
      });

      subtotal += unitPrice * item.quantity;
    }

    const settings = await this.orders.getStoreSettings();
    const { deliveryZone, deliveryFee } = calculateDeliveryFee(
      subtotal,
      input.shippingAddress.district,
      settings,
    );

    const discount = 0;
    const total = subtotal + deliveryFee - discount;

    try {
      const order = await this.orders.createWithAtomicStock({
        orderNumber: generateOrderNumber(),
        userId,
        customer: input.customer,
        shippingAddress: {
          division: input.shippingAddress.division,
          district: input.shippingAddress.district,
          addressLine: input.shippingAddress.addressLine,
          deliveryZone,
          note: input.shippingAddress.note,
        },
        items: resolvedItems,
        subtotal,
        deliveryFee,
        discount,
        total,
        paymentMethod: 'COD',
        note: input.shippingAddress.note,
      });
      this.notifications.notifyOrderPlaced(order);
      return order;
    } catch (error) {
      if (error instanceof InsufficientStockError) {
        throw new ConflictHttpError(
          'One or more items went out of stock during checkout',
        );
      }
      throw error;
    }
  }

  // --- Guest Tracking & Customer Order History ---

  async trackOrder(orderNumber: string, phone: string): Promise<Order> {
    const order = await this.orders.findByOrderNumber(orderNumber);
    if (!order || order.customer.phone !== phone.trim()) {
      throw new NotFoundHttpError(
        'No order found matching that order number and phone',
      );
    }
    return order;
  }

  async listMyOrders(
    userId: string,
    page = 1,
    limit = 10,
  ): Promise<PaginatedResult<Order>> {
    return this.orders.listByUserId(userId, { page, limit });
  }

  async getMyOrderById(orderId: string, userId: string): Promise<Order> {
    const order = await this.orders.findById(orderId);
    if (!order) {
      throw new NotFoundHttpError('Order not found');
    }
    if (order.userId !== userId) {
      throw new ForbiddenError('You do not have access to this order');
    }
    return order;
  }

  // --- Admin Order Management ---

  async listAdminOrders(
    filter: OrderListFilter,
    page = 1,
    limit = 20,
  ): Promise<PaginatedResult<Order>> {
    return this.orders.listAdmin(filter, { page, limit });
  }

  async getAdminOrderById(orderId: string): Promise<Order> {
    const order = await this.orders.findById(orderId);
    if (!order) {
      throw new NotFoundHttpError('Order not found');
    }
    return order;
  }

  async updateAdminOrderStatus(
    orderId: string,
    input: UpdateOrderStatusInput,
    adminUserId?: string,
  ): Promise<Order> {
    const existing = await this.orders.findById(orderId);
    if (!existing) {
      throw new NotFoundHttpError('Order not found');
    }

    if (existing.orderStatus === input.orderStatus) {
      throw new BadRequestError(`Order is already ${input.orderStatus}`);
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[existing.orderStatus];
    if (!allowedNext.includes(input.orderStatus)) {
      throw new BadRequestError(
        `Cannot transition order from ${existing.orderStatus} to ${input.orderStatus}`,
      );
    }

    const updated = await this.orders.updateStatusWithStockAdjustment(orderId, {
      orderStatus: input.orderStatus,
      trackingCode: input.trackingCode,
      note: input.note,
      updatedBy: adminUserId,
    });

    if (!updated) {
      throw new NotFoundHttpError('Order not found');
    }

    this.notifications.notifyOrderStatusUpdated(updated);
    return updated;
  }

  async deleteAdminOrder(orderId: string): Promise<void> {
    const existing = await this.orders.findById(orderId);
    if (!existing) {
      throw new NotFoundHttpError('Order not found');
    }

    const deleted = await this.orders.deleteById(orderId);
    if (!deleted) {
      throw new NotFoundHttpError('Order not found');
    }
  }
}

export const orderService = new OrderService();
