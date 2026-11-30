// Catalog, product variant, and inventory stock movement service.
// Enforces Repository Pattern via IProductRepository with zero DB imports.

import type {
  CreateProductInput,
  Product,
  ProductQueryInput,
  ProductStatus,
  ProductVariant,
  ProductVariantInput,
  ProductWithVariants,
  StockMovement,
  UpdateProductInput,
} from '@shokh/shared';
import {
  ConflictError,
  type IProductRepository,
  type PaginatedResult,
  productRepository,
} from '../repositories';
import {
  BadRequestError,
  ConflictHttpError,
  NotFoundHttpError,
} from '../utils/http-error';
import { normalizeAndValidateMedia } from '../utils/media-validation';

function slugifyTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

// Service managing public storefront catalog and admin product/variant CRUD.
export class ProductService {
  constructor(
    private readonly products: IProductRepository = productRepository,
  ) {}

  // --- Public Storefront Queries ---

  async listPublicProducts(
    query: ProductQueryInput,
  ): Promise<PaginatedResult<Product>> {
    return this.products.list(
      {
        category: query.category,
        status: 'ACTIVE',
        search: query.search,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,
        inStockOnly: query.inStock,
        isFeatured: query.featured,
        sort: query.sort,
      },
      { page: query.page, limit: query.limit },
    );
  }

  async getPublicProductBySlug(slug: string): Promise<ProductWithVariants> {
    const product = await this.products.findBySlug(slug);
    if (!product || product.status !== 'ACTIVE') {
      throw new NotFoundHttpError('Product not found');
    }
    return {
      ...product,
      variants: product.variants.filter((variant) => variant.isActive),
    };
  }

  // --- Admin Product Management ---

  async listAdminProducts(
    query: ProductQueryInput & { status?: ProductStatus },
  ): Promise<PaginatedResult<Product>> {
    return this.products.list(
      {
        category: query.category,
        status: query.status,
        search: query.search,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,
        inStockOnly: query.inStock,
        isFeatured: query.featured,
        sort: query.sort,
      },
      { page: query.page, limit: query.limit },
    );
  }

  async getAdminProductById(id: string): Promise<ProductWithVariants> {
    const product = await this.products.findById(id);
    if (!product) {
      throw new NotFoundHttpError('Product not found');
    }
    return product;
  }

  async createProduct(
    input: CreateProductInput,
    adminUserId?: string,
  ): Promise<ProductWithVariants> {
    const slug = input.slug ?? slugifyTitle(input.title);
    if (!slug) {
      throw new BadRequestError('Unable to generate a valid product slug');
    }

    const media = normalizeAndValidateMedia(input.media);

    let createdProduct: Product;
    try {
      createdProduct = await this.products.create({
        title: input.title,
        slug,
        category: input.category,
        description: input.description,
        basePrice: input.basePrice,
        compareAtPrice: input.compareAtPrice,
        media,
        specs: input.specs,
        status: input.status,
        isFeatured: input.isFeatured,
      });
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictHttpError(error.message);
      }
      throw error;
    }

    const variants: ProductVariant[] = [];
    try {
      for (const variantInput of input.variants) {
        const variant = await this.products.createVariant({
          productId: createdProduct.id,
          sku: variantInput.sku,
          attributes: variantInput.attributes,
          priceOverride: variantInput.priceOverride,
          stock: variantInput.stock,
          lowStockThreshold: variantInput.lowStockThreshold,
          imageUrl: variantInput.imageUrl,
          isActive: variantInput.isActive,
        });
        variants.push(variant);

        if (variant.stock > 0) {
          await this.products.createStockMovement({
            productId: createdProduct.id,
            variantId: variant.id,
            delta: variant.stock,
            reason: 'ADMIN_RESTOCK',
            referenceId: adminUserId,
          });
        }
      }
    } catch (error) {
      await this.products.deleteById(createdProduct.id);
      if (error instanceof ConflictError) {
        throw new ConflictHttpError(error.message);
      }
      throw error;
    }

    const refreshed = await this.products.findById(createdProduct.id);
    return refreshed ?? { ...createdProduct, variants };
  }

  async updateProduct(
    id: string,
    patch: UpdateProductInput,
  ): Promise<ProductWithVariants> {
    const media = patch.media
      ? normalizeAndValidateMedia(patch.media)
      : undefined;

    try {
      const updated = await this.products.updateById(id, {
        title: patch.title,
        slug: patch.slug,
        category: patch.category,
        description: patch.description,
        basePrice: patch.basePrice,
        compareAtPrice: patch.compareAtPrice,
        ...(media ? { media } : {}),
        specs: patch.specs,
        status: patch.status,
        isFeatured: patch.isFeatured,
      });

      if (!updated) {
        throw new NotFoundHttpError('Product not found');
      }

      return this.getAdminProductById(updated.id);
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictHttpError(error.message);
      }
      throw error;
    }
  }

  async deleteProduct(id: string): Promise<void> {
    const deleted = await this.products.deleteById(id);
    if (!deleted) {
      throw new NotFoundHttpError('Product not found');
    }
  }

  // --- Variant & Inventory Management ---

  async addVariant(
    productId: string,
    input: ProductVariantInput,
    adminUserId?: string,
  ): Promise<ProductVariant> {
    const product = await this.products.findById(productId);
    if (!product) {
      throw new NotFoundHttpError('Product not found');
    }

    try {
      const variant = await this.products.createVariant({
        productId,
        sku: input.sku,
        attributes: input.attributes,
        priceOverride: input.priceOverride,
        stock: input.stock,
        lowStockThreshold: input.lowStockThreshold,
        imageUrl: input.imageUrl,
        isActive: input.isActive,
      });

      if (variant.stock > 0) {
        await this.products.createStockMovement({
          productId,
          variantId: variant.id,
          delta: variant.stock,
          reason: 'ADMIN_RESTOCK',
          referenceId: adminUserId,
        });
      }

      return variant;
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictHttpError(error.message);
      }
      throw error;
    }
  }

  async updateVariant(
    variantId: string,
    patch: Partial<ProductVariantInput>,
    adminUserId?: string,
  ): Promise<ProductVariant> {
    const existing = await this.products.findVariantById(variantId);
    if (!existing) {
      throw new NotFoundHttpError('Product variant not found');
    }

    try {
      const updated = await this.products.updateVariantById(variantId, patch);
      if (!updated) {
        throw new NotFoundHttpError('Product variant not found');
      }

      if (patch.stock !== undefined && patch.stock !== existing.stock) {
        await this.products.createStockMovement({
          productId: existing.productId,
          variantId: existing.id,
          delta: patch.stock - existing.stock,
          reason: 'ADMIN_ADJUSTMENT',
          referenceId: adminUserId,
        });
      }

      return updated;
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictHttpError(error.message);
      }
      throw error;
    }
  }

  async adjustVariantStock(
    variantId: string,
    delta: number,
    reason: 'ADMIN_RESTOCK' | 'ADMIN_ADJUSTMENT',
    adminUserId?: string,
  ): Promise<ProductVariant> {
    const existing = await this.products.findVariantById(variantId);
    if (!existing) {
      throw new NotFoundHttpError('Product variant not found');
    }

    const nextStock = existing.stock + delta;
    if (nextStock < 0) {
      throw new BadRequestError('Resulting stock cannot be negative');
    }

    const updated = await this.products.updateVariantById(variantId, {
      stock: nextStock,
    });
    if (!updated) {
      throw new NotFoundHttpError('Product variant not found');
    }

    await this.products.createStockMovement({
      productId: existing.productId,
      variantId: existing.id,
      delta,
      reason,
      referenceId: adminUserId,
    });

    return updated;
  }

  async deleteVariant(variantId: string): Promise<void> {
    const deleted = await this.products.deleteVariantById(variantId);
    if (!deleted) {
      throw new NotFoundHttpError('Product variant not found');
    }
  }

  async listStockMovements(
    productId: string,
    limit = 50,
  ): Promise<StockMovement[]> {
    return this.products.listStockMovements(productId, limit);
  }
}

export const productService = new ProductService();
