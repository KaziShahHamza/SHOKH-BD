/**
 * Repository interface for catalog products, variants, and inventory stock movements.
 * Abstracts all catalog persistence and stock recalculations behind opaque string IDs.
 */

import type {
  Product,
  ProductCategory,
  ProductMedia,
  ProductStatus,
  ProductVariant,
  ProductWithVariants,
  StockMovement,
  StockMovementReason,
} from '@shokh/shared';
import type { PaginatedResult, PaginationParams } from './common';

export type ProductSortOption = 'newest' | 'price_asc' | 'price_desc';

export interface ProductListFilter {
  category?: ProductCategory;
  status?: ProductStatus;
  search?: string;
  inStockOnly?: boolean;
  isFeatured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSortOption;
}

export interface CreateProductInput {
  title: string;
  slug: string;
  category: ProductCategory;
  description: string;
  basePrice: number;
  compareAtPrice?: number;
  media?: ProductMedia[];
  specs?: Record<string, string>;
  status?: ProductStatus;
  isFeatured?: boolean;
}

export interface UpdateProductInput {
  title?: string;
  slug?: string;
  category?: ProductCategory;
  description?: string;
  basePrice?: number;
  compareAtPrice?: number | null;
  media?: ProductMedia[];
  specs?: Record<string, string>;
  status?: ProductStatus;
  isFeatured?: boolean;
}

export interface CreateProductVariantInput {
  productId: string;
  sku: string;
  attributes: Record<string, string>;
  priceOverride?: number;
  stock: number;
  lowStockThreshold?: number;
  imageUrl?: string;
  isActive?: boolean;
}

export interface UpdateProductVariantInput {
  sku?: string;
  attributes?: Record<string, string>;
  priceOverride?: number | null;
  stock?: number;
  lowStockThreshold?: number;
  imageUrl?: string | null;
  isActive?: boolean;
}

export interface CreateStockMovementInput {
  productId: string;
  variantId: string;
  delta: number;
  reason: StockMovementReason;
  referenceId?: string;
}

export interface IProductRepository {
  findById(id: string): Promise<ProductWithVariants | null>;
  findBySlug(slug: string): Promise<ProductWithVariants | null>;
  list(
    filter: ProductListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<Product>>;
  create(input: CreateProductInput): Promise<Product>;
  updateById(id: string, patch: UpdateProductInput): Promise<Product | null>;
  deleteById(id: string): Promise<boolean>;

  findVariantById(variantId: string): Promise<ProductVariant | null>;
  findVariantBySku(sku: string): Promise<ProductVariant | null>;
  listVariantsByProductId(productId: string): Promise<ProductVariant[]>;
  createVariant(input: CreateProductVariantInput): Promise<ProductVariant>;
  updateVariantById(
    variantId: string,
    patch: UpdateProductVariantInput,
  ): Promise<ProductVariant | null>;
  deleteVariantById(variantId: string): Promise<boolean>;
  recalculateProductTotalStock(productId: string): Promise<number>;

  createStockMovement(input: CreateStockMovementInput): Promise<StockMovement>;
  listStockMovements(
    productId: string,
    limit?: number,
  ): Promise<StockMovement[]>;
}
