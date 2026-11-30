/**
 * Domain mappers for Product, ProductVariant, and StockMovement documents.
 * Converts Mongoose maps and ObjectIds into clean shared domain types.
 */

import type {
  Product,
  ProductMedia,
  ProductVariant,
  StockMovement,
} from '@shokh/shared';
import { toIsoString, toStringRecord, type IdLike } from './common.mapper';

// --- Product & Variant Mappers ---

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
    ...(doc.compareAtPrice != null
      ? { compareAtPrice: doc.compareAtPrice }
      : {}),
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

// --- Inventory Audit Mapper ---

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
