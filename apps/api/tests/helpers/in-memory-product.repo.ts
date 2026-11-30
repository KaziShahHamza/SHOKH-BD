// In-memory IProductRepository implementation for API integration tests.
// Stores products, variants, and stock movement logs in memory.

import crypto from 'node:crypto';
import type {
  Product,
  ProductVariant,
  ProductWithVariants,
  StockMovement,
} from '@shokh/shared';
import type {
  CreateProductInput,
  CreateProductVariantInput,
  CreateStockMovementInput,
  IProductRepository,
  PaginatedResult,
  PaginationParams,
  ProductListFilter,
  UpdateProductInput,
  UpdateProductVariantInput,
} from '../../src/repositories';

function newId(): string {
  return crypto.randomBytes(12).toString('hex');
}

export class InMemoryProductRepository implements IProductRepository {
  readonly products = new Map<string, Product>();
  readonly variants = new Map<string, ProductVariant>();
  readonly movements: StockMovement[] = [];

  async findById(id: string): Promise<ProductWithVariants | null> {
    const p = this.products.get(id);
    if (!p) return null;
    return { ...p, variants: await this.listVariantsByProductId(id) };
  }

  async findBySlug(slug: string): Promise<ProductWithVariants | null> {
    for (const p of this.products.values()) {
      if (p.slug === slug) {
        return { ...p, variants: await this.listVariantsByProductId(p.id) };
      }
    }
    return null;
  }

  async list(
    filter: ProductListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<Product>> {
    const items = [...this.products.values()].filter((p) => {
      if (filter.category && p.category !== filter.category) return false;
      if (filter.status && p.status !== filter.status) return false;
      if (filter.inStockOnly && p.totalStock <= 0) return false;
      return true;
    });
    return {
      items,
      total: items.length,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  async create(input: CreateProductInput): Promise<Product> {
    const now = new Date().toISOString();
    const product: Product = {
      id: newId(),
      title: input.title,
      slug: input.slug,
      category: input.category,
      description: input.description,
      basePrice: input.basePrice,
      compareAtPrice: input.compareAtPrice,
      media: input.media ?? [],
      specs: input.specs ?? {},
      status: input.status ?? 'ACTIVE',
      isFeatured: input.isFeatured ?? false,
      totalStock: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.products.set(product.id, product);
    return product;
  }

  async updateById(id: string, patch: UpdateProductInput) {
    const p = this.products.get(id);
    if (!p) return null;
    const updated: Product = {
      ...p,
      ...patch,
      compareAtPrice:
        patch.compareAtPrice === null
          ? undefined
          : (patch.compareAtPrice ?? p.compareAtPrice),
      updatedAt: new Date().toISOString(),
    };
    this.products.set(id, updated);
    return updated;
  }

  async deleteById(id: string) {
    return this.products.delete(id);
  }

  async findVariantById(variantId: string) {
    return this.variants.get(variantId) ?? null;
  }

  async findVariantBySku(sku: string) {
    for (const v of this.variants.values()) {
      if (v.sku === sku.toUpperCase()) return v;
    }
    return null;
  }

  async listVariantsByProductId(productId: string) {
    return [...this.variants.values()].filter((v) => v.productId === productId);
  }

  async createVariant(
    input: CreateProductVariantInput,
  ): Promise<ProductVariant> {
    const variant: ProductVariant = {
      id: newId(),
      productId: input.productId,
      sku: input.sku.toUpperCase(),
      attributes: input.attributes,
      priceOverride: input.priceOverride,
      stock: input.stock,
      lowStockThreshold: input.lowStockThreshold ?? 5,
      imageUrl: input.imageUrl,
      isActive: input.isActive ?? true,
    };
    this.variants.set(variant.id, variant);
    await this.recalculateProductTotalStock(input.productId);
    return variant;
  }

  async updateVariantById(variantId: string, patch: UpdateProductVariantInput) {
    const v = this.variants.get(variantId);
    if (!v) return null;
    const updated: ProductVariant = {
      ...v,
      ...patch,
      priceOverride:
        patch.priceOverride === null
          ? undefined
          : (patch.priceOverride ?? v.priceOverride),
      imageUrl:
        patch.imageUrl === null ? undefined : (patch.imageUrl ?? v.imageUrl),
    };
    this.variants.set(variantId, updated);
    await this.recalculateProductTotalStock(v.productId);
    return updated;
  }

  async deleteVariantById(variantId: string) {
    return this.variants.delete(variantId);
  }

  async recalculateProductTotalStock(productId: string) {
    const total = [...this.variants.values()]
      .filter((v) => v.productId === productId && v.isActive)
      .reduce((sum, v) => sum + v.stock, 0);
    const p = this.products.get(productId);
    if (p) this.products.set(productId, { ...p, totalStock: total });
    return total;
  }

  async createStockMovement(input: CreateStockMovementInput) {
    const movement: StockMovement = {
      id: newId(),
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.movements.push(movement);
    return movement;
  }

  async listStockMovements(productId: string) {
    return this.movements.filter((m) => m.productId === productId);
  }
}
