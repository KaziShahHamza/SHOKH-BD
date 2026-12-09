// Courier fulfillment service coordinating Steadfast booking, status sync, and webhooks.
// Uses IOrderRepository and ICourierProvider so order logic stays decoupled from vendors.

import crypto from 'node:crypto';
import type { Order, OrderStatus } from '@shokh/shared';
import { env } from '../config/env';
import {
  steadfastCourierProvider,
  type ICourierProvider,
} from '../providers/courier';
import { orderRepository, type IOrderRepository } from '../repositories';
import {
  BadRequestError,
  ConflictHttpError,
  NotFoundHttpError,
  UnauthorizedError,
} from '../utils/http-error';
import { orderService, type OrderService } from './order.service';

// --- Steadfast Status Mapping ---

function mapCourierToOrderStatus(
  deliveryStatus: string,
  currentStatus: OrderStatus,
): OrderStatus | null {
  const normalized = deliveryStatus.trim().toLowerCase();
  if (normalized === 'delivered' || normalized === 'partial_delivered') {
    return currentStatus !== 'DELIVERED' ? 'DELIVERED' : null;
  }
  if (normalized === 'cancelled') {
    if (currentStatus === 'SHIPPED') {
      return 'RETURNED';
    }
    if (currentStatus === 'PENDING' || currentStatus === 'CONFIRMED') {
      return 'CANCELLED';
    }
  }
  return null;
}

function verifyBearerToken(
  expectedSecret: string,
  authHeader?: string,
): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const provided = authHeader.slice('Bearer '.length).trim();
  const expectedBuf = Buffer.from(expectedSecret, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

// --- Webhook Payload ---

export interface SteadfastWebhookPayload {
  consignment_id?: number | string;
  invoice?: string;
  tracking_code?: string;
  status?: string;
  delivery_status?: string;
  tracking_message?: string;
}

// --- Service ---

export class CourierService {
  constructor(
    private readonly orders: IOrderRepository = orderRepository,
    private readonly courier: ICourierProvider = steadfastCourierProvider,
    private readonly orderSvc: OrderService = orderService,
  ) {}

  async bookOrderWithSteadfast(
    orderId: string,
    adminUserId: string,
  ): Promise<Order> {
    if (!this.courier.isConfigured()) {
      throw new BadRequestError(
        'Steadfast Courier is not configured. Set STEADFAST_API_KEY and STEADFAST_SECRET_KEY on the API server.',
      );
    }

    const order = await this.orders.findById(orderId);
    if (!order) {
      throw new NotFoundHttpError('Order not found');
    }

    if (order.courier?.consignmentId) {
      throw new ConflictHttpError(
        `Order is already booked with ${order.courier.provider} (CID: ${order.courier.consignmentId})`,
      );
    }

    if (
      order.orderStatus === 'CANCELLED' ||
      order.orderStatus === 'RETURNED' ||
      order.orderStatus === 'DELIVERED'
    ) {
      throw new BadRequestError(
        `Cannot book a ${order.orderStatus} order with Steadfast`,
      );
    }

    const fullAddress = `${order.shippingAddress.addressLine}, ${order.shippingAddress.district}, ${order.shippingAddress.division}`;
    const booking = await this.courier.createParcel({
      invoice: order.orderNumber,
      recipientName: order.customer.name,
      recipientPhone: order.customer.phone,
      recipientAddress: fullAddress,
      codAmount: order.paymentStatus === 'PAID' ? 0 : order.total,
      note: order.shippingAddress.note,
    });

    const withCourier = await this.orders.updateCourierInfo(
      order.id,
      {
        provider: booking.provider,
        consignmentId: booking.consignmentId,
        trackingCode: booking.trackingCode,
        deliveryStatus: booking.deliveryStatus,
        lastSyncedAt: new Date().toISOString(),
      },
      booking.trackingCode,
    );

    if (!withCourier) {
      throw new NotFoundHttpError('Order not found');
    }

    if (
      withCourier.orderStatus === 'PENDING' ||
      withCourier.orderStatus === 'CONFIRMED'
    ) {
      return this.orderSvc.updateAdminOrderStatus(
        withCourier.id,
        {
          orderStatus: 'SHIPPED',
          trackingCode: booking.trackingCode,
          note: `Dispatched via Steadfast (CID: ${booking.consignmentId})`,
        },
        adminUserId,
      );
    }

    return withCourier;
  }

  async syncOrderCourierStatus(
    orderId: string,
    adminUserId?: string,
  ): Promise<Order> {
    if (!this.courier.isConfigured()) {
      throw new BadRequestError(
        'Steadfast Courier is not configured on this server.',
      );
    }

    const order = await this.orders.findById(orderId);
    if (!order) {
      throw new NotFoundHttpError('Order not found');
    }

    const statusResult = await this.courier.getDeliveryStatus({
      consignmentId: order.courier?.consignmentId,
      trackingCode: order.courier?.trackingCode ?? order.trackingCode,
      invoice: order.orderNumber,
    });

    return this.applyCourierDeliveryStatus(
      order,
      statusResult.deliveryStatus,
      adminUserId,
    );
  }

  async handleSteadfastWebhook(
    payload: SteadfastWebhookPayload,
    authHeader?: string,
  ): Promise<{ matched: boolean; orderNumber?: string }> {
    if (env.STEADFAST_WEBHOOK_SECRET) {
      if (!verifyBearerToken(env.STEADFAST_WEBHOOK_SECRET, authHeader)) {
        throw new UnauthorizedError('Invalid Steadfast webhook token');
      }
    } else if (env.NODE_ENV === 'production') {
      throw new UnauthorizedError(
        'STEADFAST_WEBHOOK_SECRET is not configured in production',
      );
    }

    const deliveryStatus = (
      payload.delivery_status ||
      payload.status ||
      ''
    ).trim();
    if (!deliveryStatus) {
      throw new BadRequestError('Missing delivery status in webhook payload');
    }

    let order: Order | null = null;
    if (payload.invoice) {
      order = await this.orders.findByOrderNumber(payload.invoice.trim());
    }
    if (!order && payload.tracking_code) {
      order = await this.orders.findByTrackingCode(
        payload.tracking_code.trim(),
      );
    }

    if (!order) {
      return { matched: false };
    }

    const updated = await this.applyCourierDeliveryStatus(
      order,
      deliveryStatus,
      undefined,
      payload.tracking_message,
      payload.consignment_id ? String(payload.consignment_id) : undefined,
      payload.tracking_code,
    );

    return { matched: true, orderNumber: updated.orderNumber };
  }

  private async applyCourierDeliveryStatus(
    order: Order,
    deliveryStatus: string,
    adminUserId?: string,
    trackingMessage?: string,
    consignmentId?: string,
    trackingCode?: string,
  ): Promise<Order> {
    const updatedCourierOrder = await this.orders.updateCourierInfo(
      order.id,
      {
        provider: order.courier?.provider ?? 'STEADFAST',
        consignmentId: consignmentId ?? order.courier?.consignmentId,
        trackingCode:
          trackingCode ?? order.courier?.trackingCode ?? order.trackingCode,
        deliveryStatus,
        lastSyncedAt: new Date().toISOString(),
      },
      trackingCode ?? order.courier?.trackingCode ?? order.trackingCode,
    );

    const latest = updatedCourierOrder ?? order;
    const mappedStatus = mapCourierToOrderStatus(
      deliveryStatus,
      latest.orderStatus,
    );

    if (mappedStatus) {
      try {
        return await this.orderSvc.updateAdminOrderStatus(
          latest.id,
          {
            orderStatus: mappedStatus,
            note:
              trackingMessage ||
              `Synced from Steadfast status: ${deliveryStatus}`,
          },
          adminUserId,
        );
      } catch {
        return latest;
      }
    }

    return latest;
  }
}

export const courierService = new CourierService();
