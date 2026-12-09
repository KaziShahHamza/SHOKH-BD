// Repository interface for orders, atomic COD stock updates, store settings, and phone flags.
// Isolates transactional stock deduction/restoration from service business logic.

import type {
  Order,
  OrderCourierInfo,
  OrderCustomer,
  OrderItem,
  OrderShippingAddress,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PhoneFlag,
  StoreSettings,
} from '@shokh/shared';
import type { PaginatedResult, PaginationParams } from './common';

export interface OrderListFilter {
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
  search?: string;
  fromDate?: Date;
  toDate?: Date;
}

export interface CreateOrderInput {
  orderNumber: string;
  userId?: string;
  customer: OrderCustomer;
  shippingAddress: OrderShippingAddress;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  note?: string;
}

export interface UpdateOrderStatusInput {
  orderStatus: OrderStatus;
  paymentStatus?: PaymentStatus;
  trackingCode?: string;
  note?: string;
  updatedBy?: string;
}

export interface UpdateStoreSettingsInput {
  insideDhakaFee?: number;
  outsideDhakaFee?: number;
  freeShippingThreshold?: number | null;
  announcementText?: string;
  adminOrderEmail?: string;
}

export interface UpsertPhoneFlagInput {
  phone: string;
  isFlagged: boolean;
  reason?: string;
  updatedBy: string;
}

export interface IOrderRepository {
  createWithAtomicStock(input: CreateOrderInput): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  findByOrderNumber(orderNumber: string): Promise<Order | null>;
  findByTrackingCode(trackingCode: string): Promise<Order | null>;
  listByUserId(
    userId: string,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<Order>>;
  listAdmin(
    filter: OrderListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<Order>>;
  updateStatusWithStockAdjustment(
    orderId: string,
    input: UpdateOrderStatusInput,
  ): Promise<Order | null>;
  updateCourierInfo(
    orderId: string,
    courier: OrderCourierInfo,
    trackingCode?: string,
  ): Promise<Order | null>;
  deleteById(orderId: string): Promise<boolean>;

  getStoreSettings(): Promise<StoreSettings>;
  upsertStoreSettings(patch: UpdateStoreSettingsInput): Promise<StoreSettings>;

  findPhoneFlag(phone: string): Promise<PhoneFlag | null>;
  upsertPhoneFlag(input: UpsertPhoneFlagInput): Promise<PhoneFlag>;
  listPhoneFlags(): Promise<PhoneFlag[]>;
}
