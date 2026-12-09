// Domain mappers for Order, StoreSettings, and PhoneFlag Mongoose documents.
// Normalizes nested order snapshots and status history into opaque string IDs.

import type {
  Order,
  OrderItem,
  OrderStatusHistoryEntry,
  PhoneFlag,
  StoreSettings,
} from '@shokh/shared';
import { toIsoString, toStringRecord, type IdLike } from './common.mapper';

// --- Order Mapper ---

export function mapOrder(doc: {
  _id: IdLike;
  orderNumber: string;
  userId?: IdLike | null;
  customer: {
    name: string;
    email?: string | null;
    phone: string;
  };
  shippingAddress: {
    division: Order['shippingAddress']['division'];
    district: string;
    addressLine: string;
    deliveryZone: Order['shippingAddress']['deliveryZone'];
    note?: string | null;
  };
  items: Array<{
    productId: IdLike;
    variantId: IdLike;
    sku: string;
    title: string;
    attributes?: Map<string, string> | Record<string, string>;
    unitPrice: number;
    quantity: number;
    imageUrl?: string | null;
  }>;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: Order['paymentMethod'];
  paymentStatus: Order['paymentStatus'];
  orderStatus: Order['orderStatus'];
  trackingCode?: string | null;
  courier?: {
    provider: 'STEADFAST';
    consignmentId?: string | null;
    trackingCode?: string | null;
    deliveryStatus?: string | null;
    lastSyncedAt?: Date | null;
  } | null;
  statusHistory: Array<{
    status: OrderStatusHistoryEntry['status'];
    note?: string | null;
    updatedBy?: IdLike | null;
    at: Date;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}): Order {
  const mappedItems: OrderItem[] = doc.items.map((item) => ({
    productId: item.productId.toString(),
    variantId: item.variantId.toString(),
    sku: item.sku,
    title: item.title,
    attributes: toStringRecord(item.attributes),
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    ...(item.imageUrl ? { imageUrl: item.imageUrl } : {}),
  }));

  const mappedHistory: OrderStatusHistoryEntry[] = (
    doc.statusHistory ?? []
  ).map((entry) => ({
    status: entry.status,
    ...(entry.note ? { note: entry.note } : {}),
    ...(entry.updatedBy ? { updatedBy: entry.updatedBy.toString() } : {}),
    at: toIsoString(entry.at),
  }));

  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    ...(doc.userId ? { userId: doc.userId.toString() } : {}),
    customer: {
      name: doc.customer.name,
      ...(doc.customer.email ? { email: doc.customer.email } : {}),
      phone: doc.customer.phone,
    },
    shippingAddress: {
      division: doc.shippingAddress.division,
      district: doc.shippingAddress.district,
      addressLine: doc.shippingAddress.addressLine,
      deliveryZone: doc.shippingAddress.deliveryZone,
      ...(doc.shippingAddress.note ? { note: doc.shippingAddress.note } : {}),
    },
    items: mappedItems,
    subtotal: doc.subtotal,
    deliveryFee: doc.deliveryFee,
    discount: doc.discount,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    orderStatus: doc.orderStatus,
    ...(doc.trackingCode ? { trackingCode: doc.trackingCode } : {}),
    ...(doc.courier
      ? {
          courier: {
            provider: doc.courier.provider,
            ...(doc.courier.consignmentId
              ? { consignmentId: doc.courier.consignmentId }
              : {}),
            ...(doc.courier.trackingCode
              ? { trackingCode: doc.courier.trackingCode }
              : {}),
            ...(doc.courier.deliveryStatus
              ? { deliveryStatus: doc.courier.deliveryStatus }
              : {}),
            ...(doc.courier.lastSyncedAt
              ? { lastSyncedAt: toIsoString(doc.courier.lastSyncedAt) }
              : {}),
          },
        }
      : {}),
    statusHistory: mappedHistory,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

// --- Store Settings & COD Flag Mappers ---

export function mapStoreSettings(doc: {
  insideDhakaFee: number;
  outsideDhakaFee: number;
  freeShippingThreshold?: number | null;
  announcementText: string;
  adminOrderEmail?: string | null;
}): StoreSettings {
  return {
    insideDhakaFee: doc.insideDhakaFee,
    outsideDhakaFee: doc.outsideDhakaFee,
    freeShippingThreshold: doc.freeShippingThreshold ?? null,
    announcementText: doc.announcementText,
    ...(doc.adminOrderEmail ? { adminOrderEmail: doc.adminOrderEmail } : {}),
  };
}

export function mapPhoneFlag(doc: {
  _id: IdLike;
  phone: string;
  isFlagged: boolean;
  reason?: string | null;
  updatedBy: IdLike;
  updatedAt?: Date;
}): PhoneFlag {
  return {
    id: doc._id.toString(),
    phone: doc.phone,
    isFlagged: doc.isFlagged,
    ...(doc.reason ? { reason: doc.reason } : {}),
    updatedBy: doc.updatedBy.toString(),
    updatedAt: toIsoString(doc.updatedAt),
  };
}
