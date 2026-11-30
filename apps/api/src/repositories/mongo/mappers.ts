/**
 * Shared Mongoose-to-domain mapping helpers for MongoDB repository implementations.
 * Ensures ObjectIds and Mongoose internals never leak outside the repository layer.
 */
import mongoose from 'mongoose';
import type {
  Address,
  Order,
  OrderItem,
  OrderStatusHistoryEntry,
  PhoneFlag,
  Product,
  ProductMedia,
  ProductVariant,
  StockMovement,
  StoreSettings,
} from '@shokh/shared';
import { InvalidReferenceError } from '../errors';
import type {
  AuthTokenRecord,
  AuthTokenType,
  UserAuthRecord,
} from '../interfaces/user.repository.interface';

type IdLike = mongoose.Types.ObjectId | string;

/**
 * Validates and converts an opaque string ID into a MongoDB ObjectId.
 */
export function toObjectId(id: string, fieldName = 'id'): mongoose.Types.ObjectId {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new InvalidReferenceError(`Invalid ${fieldName}: ${id}`);
  }
  return new mongoose.Types.ObjectId(id);
}

/**
 * Normalizes a Mongoose Map or plain object into a plain string record.
 */
export function toStringRecord(
  value: Map<string, string> | Record<string, string> | undefined,
): Record<string, string> {
  if (!value) {
    return {};
  }
  if (value instanceof Map) {
    return Object.fromEntries(value.entries());
  }
  return { ...value };
}

function toIsoString(value: Date | string | undefined): string {
  if (!value) {
    return new Date(0).toISOString();
  }
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

/**
 * Maps a raw User document into a UserAuthRecord with opaque string ID.
 */
export function mapUser(doc: {
  _id: IdLike;
  name: string;
  email: string;
  phone?: string | null;
  passwordHash?: string | null;
  googleId?: string | null;
  role: UserAuthRecord['role'];
  isEmailVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}): UserAuthRecord {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    ...(doc.phone ? { phone: doc.phone } : {}),
    ...(doc.passwordHash ? { passwordHash: doc.passwordHash } : {}),
    ...(doc.googleId ? { googleId: doc.googleId } : {}),
    role: doc.role,
    isEmailVerified: doc.isEmailVerified,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

/**
 * Maps a raw Address document into a domain Address.
 */
export function mapAddress(doc: {
  _id: IdLike;
  userId: IdLike;
  label: string;
  recipientName: string;
  phone: string;
  division: Address['division'];
  district: string;
  addressLine: string;
  isDefault: boolean;
}): Address {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    label: doc.label,
    recipientName: doc.recipientName,
    phone: doc.phone,
    division: doc.division,
    district: doc.district,
    addressLine: doc.addressLine,
    isDefault: doc.isDefault,
  };
}

/**
 * Maps a raw AuthToken document into an AuthTokenRecord.
 */
export function mapAuthToken(doc: {
  _id: IdLike;
  userId: IdLike;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date | null;
  createdAt?: Date;
}): AuthTokenRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    type: doc.type,
    tokenHash: doc.tokenHash,
    expiresAt: toIsoString(doc.expiresAt),
    ...(doc.revokedAt ? { revokedAt: toIsoString(doc.revokedAt) } : {}),
    createdAt: toIsoString(doc.createdAt),
  };
}

/**
 * Maps a raw Product document into a domain Product.
 */
export function mapProduct(doc: {
  _id: IdLike;
  title: string;
  slug: string;
  category: Product['category'];
  description: string;
  basePrice: number;
  compareAtPrice?: number | null;
  media?: Array<{
    id: string;
    type: ProductMedia['type'];
    source: ProductMedia['source'];
    url: string;
    publicId?: string | null;
    youtubeId?: string | null;
    alt?: string | null;
    isPrimary: boolean;
    sortOrder: number;
  }>;
  specs?: Map<string, string> | Record<string, string>;
  status: Product['status'];
  isFeatured: boolean;
  totalStock: number;
  createdAt?: Date;
  updatedAt?: Date;
}): Product {
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    category: doc.category,
    description: doc.description,
    basePrice: doc.basePrice,
    ...(doc.compareAtPrice != null ? { compareAtPrice: doc.compareAtPrice } : {}),
    media: (doc.media ?? []).map((item) => ({
      id: item.id,
      type: item.type,
      source: item.source,
      url: item.url,
      ...(item.publicId ? { publicId: item.publicId } : {}),
      ...(item.youtubeId ? { youtubeId: item.youtubeId } : {}),
      ...(item.alt ? { alt: item.alt } : {}),
      isPrimary: item.isPrimary,
      sortOrder: item.sortOrder,
    })),
    specs: toStringRecord(doc.specs),
    status: doc.status,
    isFeatured: doc.isFeatured,
    totalStock: doc.totalStock,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

/**
 * Maps a raw ProductVariant document into a domain ProductVariant.
 */
export function mapProductVariant(doc: {
  _id: IdLike;
  productId: IdLike;
  sku: string;
  attributes?: Map<string, string> | Record<string, string>;
  priceOverride?: number | null;
  stock: number;
  lowStockThreshold: number;
  imageUrl?: string | null;
  isActive: boolean;
}): ProductVariant {
  return {
    id: doc._id.toString(),
    productId: doc.productId.toString(),
    sku: doc.sku,
    attributes: toStringRecord(doc.attributes),
    ...(doc.priceOverride != null ? { priceOverride: doc.priceOverride } : {}),
    stock: doc.stock,
    lowStockThreshold: doc.lowStockThreshold,
    ...(doc.imageUrl ? { imageUrl: doc.imageUrl } : {}),
    isActive: doc.isActive,
  };
}

/**
 * Maps a raw Order document into a domain Order.
 */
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

  const mappedHistory: OrderStatusHistoryEntry[] = (doc.statusHistory ?? []).map((entry) => ({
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
    statusHistory: mappedHistory,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

/**
 * Maps a raw StockMovement document into a domain StockMovement.
 */
export function mapStockMovement(doc: {
  _id: IdLike;
  productId: IdLike;
  variantId: IdLike;
  delta: number;
  reason: StockMovement['reason'];
  referenceId?: string | null;
  createdAt?: Date;
}): StockMovement {
  return {
    id: doc._id.toString(),
    productId: doc.productId.toString(),
    variantId: doc.variantId.toString(),
    delta: doc.delta,
    reason: doc.reason,
    ...(doc.referenceId ? { referenceId: doc.referenceId } : {}),
    createdAt: toIsoString(doc.createdAt),
  };
}

/**
 * Maps a raw StoreSettings document into a domain StoreSettings object.
 */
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

/**
 * Maps a raw PhoneFlag document into a domain PhoneFlag object.
 */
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
