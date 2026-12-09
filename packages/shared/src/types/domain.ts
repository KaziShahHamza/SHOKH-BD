import type { BdDivision, DeliveryZone } from '../constants/bangladesh';
import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductCategory,
  ProductStatus,
  StockMovementReason,
  UserRole,
} from '../constants/store';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  division: BdDivision;
  district: string;
  addressLine: string;
  isDefault: boolean;
}

export type ProductMediaType = 'IMAGE' | 'YOUTUBE_VIDEO' | 'VIDEO_URL';
export type ProductMediaSource = 'CLOUDINARY' | 'EXTERNAL_URL' | 'YOUTUBE';

export interface ProductMedia {
  id: string;
  type: ProductMediaType;
  source: ProductMediaSource;
  url: string;
  publicId?: string;
  youtubeId?: string;
  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  category: ProductCategory;
  description: string;
  basePrice: number;
  compareAtPrice?: number;
  media: ProductMedia[];
  specs: Record<string, string>;
  status: ProductStatus;
  isFeatured: boolean;
  totalStock: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  attributes: Record<string, string>;
  priceOverride?: number;
  stock: number;
  lowStockThreshold: number;
  imageUrl?: string;
  isActive: boolean;
}

export interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

export interface OrderCustomer {
  name: string;
  email?: string;
  phone: string;
}

export interface OrderShippingAddress {
  division: BdDivision;
  district: string;
  addressLine: string;
  deliveryZone: DeliveryZone;
  note?: string;
}

export interface OrderItem {
  productId: string;
  variantId: string;
  sku: string;
  title: string;
  attributes: Record<string, string>;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  updatedBy?: string;
  at: string;
}

export type CourierProviderName = 'STEADFAST';

export interface OrderCourierInfo {
  provider: CourierProviderName;
  consignmentId?: string;
  trackingCode?: string;
  deliveryStatus?: string;
  lastSyncedAt?: string;
}

export interface Order {
  id: string;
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
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  trackingCode?: string;
  courier?: OrderCourierInfo;
  statusHistory: OrderStatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  variantId: string;
  delta: number;
  reason: StockMovementReason;
  referenceId?: string;
  createdAt: string;
}

export interface StoreSettings {
  insideDhakaFee: number;
  outsideDhakaFee: number;
  freeShippingThreshold: number | null;
  announcementText: string;
  adminOrderEmail?: string;
}

export interface PhoneFlag {
  id: string;
  phone: string;
  isFlagged: boolean;
  reason?: string;
  updatedBy: string;
  updatedAt: string;
}
