/**
 * MongoDB implementation of IProductRepository using Mongoose models.
 * Manages catalog products and delegates variant/stock ops to product-variant.helper.
 */

import type {
  Product,
  ProductVariant,
  ProductWithVariants,
  StockMovement,
} from '@shokh/shared';
import type mongoose from 'mongoose';
import { ProductModel, ProductVariantModel } from '../../models';
import { ConflictError } from '../errors';
import type { PaginatedResult, PaginationParams } from '../interfaces/common';
import type {
  CreateProductInput,
  CreateProductVariantInput,
  CreateStockMovementInput,
  IProductRepository,
  ProductListFilter,
  UpdateProductInput,
  UpdateProductVariantInput,
} from '../interfaces/product.repository.interface';
import { mapProduct, toObjectId } from './mappers';
import {
  createStockMovementRecord,
  createVariantRecord,
  deleteVariantRecord,
  findVariantByIdRecord,
  findVariantBySkuRecord,
  listStockMovementRecords,
  listVariantsByProduct,
  recalculateProductStock,
  updateVariantRecord,
} from './product-variant.helper';

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
}

/**
 * Mongoose-backed implementation of IProductRepository.
 */

export class MongoProductRepository implements IProductRepository {
  // --- Product Queries ---

  async findById(id: string): Promise<ProductWithVariants | null> {
    const productObjectId = toObjectId(id, 'productId');
    const doc = await ProductModel.findById(productObjectId).lean();
    if (!doc) return null;

    const variants = await this.listVariantsByProductId(id);
    return { ...mapProduct(doc), variants };
  }

  async findBySlug(slug: string): Promise<ProductWithVariants | null> {
    const doc = await ProductModel.findOne({
      slug: slug.trim().toLowerCase(),
    }).lean();
    if (!doc) return null;

    const variants = await this.listVariantsByProductId(doc._id.toString());
    return { ...mapProduct(doc), variants };
  }

  async list(
    filter: ProductListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<Product>> {
    const query: Record<string, unknown> = {};

    if (filter.category) query.category = filter.category;
    if (filter.status) query.status = filter.status;
    if (typeof filter.isFeatured === 'boolean') {
      query.isFeatured = filter.isFeatured;
    }
    if (filter.inStockOnly) {
      query.totalStock = { $gt: 0 };
    }
    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (filter.minPrice !== undefined) priceFilter.$gte = filter.minPrice;
      if (filter.maxPrice !== undefined) priceFilter.$lte = filter.maxPrice;
      query.basePrice = priceFilter;
    }
    if (filter.search && filter.search.trim().length > 0) {
      query.$text = { $search: filter.search.trim() };
    }

    const sortMap: Record<
      NonNullable<ProductListFilter['sort']>,
      Record<string, 1 | -1>
    > = {
      newest: { createdAt: -1 },
      price_asc: { basePrice: 1, createdAt: -1 },
      price_desc: { basePrice: -1, createdAt: -1 },
    };
    const sortOrder = sortMap[filter.sort ?? 'newest'];

    const page = Math.max(1, pagination.page);
    const limit = Math.max(1, Math.min(100, pagination.limit));
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      ProductModel.find(query).sort(sortOrder).skip(skip).limit(limit).lean(),
      ProductModel.countDocuments(query),
    ]);

    return { items: docs.map(mapProduct), total, page, limit };
  }

  // --- Product Mutations ---

  async create(input: CreateProductInput): Promise<Product> {
    try {
      const created = await ProductModel.create({
        ...input,
        slug: input.slug.trim().toLowerCase(),
      });
      return mapProduct(created.toObject());
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError(`Product slug "${input.slug}" already exists`);
      }
      throw error;
    }
  }

  async updateById(
    id: string,
    patch: UpdateProductInput,
  ): Promise<Product | null> {
    const setFields: Record<string, unknown> = {};
    const unsetFields: Record<string, 1> = {};

    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      if (value === null) {
        unsetFields[key] = 1;
      } else {
        setFields[key] =
          key === 'slug' && typeof value === 'string'
            ? value.toLowerCase()
            : value;
      }
    }

    const updateQuery: Record<string, unknown> = {};
    if (Object.keys(setFields).length > 0) updateQuery.$set = setFields;
    if (Object.keys(unsetFields).length > 0) updateQuery.$unset = unsetFields;

    try {
      const updated = await ProductModel.findByIdAndUpdate(
        toObjectId(id, 'productId'),
        updateQuery,
        { new: true, runValidators: true },
      ).lean();
      return updated ? mapProduct(updated) : null;
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError('Product slug already exists');
      }
      throw error;
    }
  }

  async deleteById(id: string): Promise<boolean> {
    const productObjectId = toObjectId(id, 'productId');
    await ProductVariantModel.deleteMany({ productId: productObjectId });
    const res = await ProductModel.deleteOne({ _id: productObjectId });
    return res.deletedCount > 0;
  }

  // --- Variant & Stock Movement Delegation ---

  findVariantById(variantId: string): Promise<ProductVariant | null> {
    return findVariantByIdRecord(variantId);
  }

  findVariantBySku(sku: string): Promise<ProductVariant | null> {
    return findVariantBySkuRecord(sku);
  }

  listVariantsByProductId(productId: string): Promise<ProductVariant[]> {
    return listVariantsByProduct(productId);
  }

  createVariant(input: CreateProductVariantInput): Promise<ProductVariant> {
    return createVariantRecord(input);
  }

  updateVariantById(
    variantId: string,
    patch: UpdateProductVariantInput,
  ): Promise<ProductVariant | null> {
    return updateVariantRecord(variantId, patch);
  }

  deleteVariantById(variantId: string): Promise<boolean> {
    return deleteVariantRecord(variantId);
  }

  recalculateProductTotalStock(
    productId: string,
    session?: mongoose.ClientSession,
  ): Promise<number> {
    return recalculateProductStock(productId, session);
  }

  createStockMovement(input: CreateStockMovementInput): Promise<StockMovement> {
    return createStockMovementRecord(input);
  }

  listStockMovements(productId: string, limit = 50): Promise<StockMovement[]> {
    return listStockMovementRecords(productId, limit);
  }
}
