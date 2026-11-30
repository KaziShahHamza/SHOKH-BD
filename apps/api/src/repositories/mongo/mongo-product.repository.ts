/**
 * MongoDB implementation of IProductRepository using Mongoose models.
 * Manages products, variants, denormalized totalStock, and stock movement logs.
 */
import type { Product, ProductVariant, ProductWithVariants, StockMovement } from '@shokh/shared';
import type mongoose from 'mongoose';
import { ProductModel, ProductVariantModel, StockMovementModel } from '../../models';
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
import { mapProduct, mapProductVariant, mapStockMovement, toObjectId } from './mappers';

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
  async findById(id: string): Promise<ProductWithVariants | null> {
    const productObjectId = toObjectId(id, 'productId');
    const doc = await ProductModel.findById(productObjectId).lean();
    if (!doc) {
      return null;
    }
    const variants = await this.listVariantsByProductId(id);
    return { ...mapProduct(doc), variants };
  }

  async findBySlug(slug: string): Promise<ProductWithVariants | null> {
    const doc = await ProductModel.findOne({ slug: slug.trim().toLowerCase() }).lean();
    if (!doc) {
      return null;
    }
    const variants = await this.listVariantsByProductId(doc._id.toString());
    return { ...mapProduct(doc), variants };
  }

  async list(
    filter: ProductListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<Product>> {
    const query: Record<string, unknown> = {};

    if (filter.category) {
      query.category = filter.category;
    }
    if (filter.status) {
      query.status = filter.status;
    }
    if (typeof filter.isFeatured === 'boolean') {
      query.isFeatured = filter.isFeatured;
    }
    if (filter.inStockOnly) {
      query.totalStock = { $gt: 0 };
    }
    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (filter.minPrice !== undefined) {
        priceFilter.$gte = filter.minPrice;
      }
      if (filter.maxPrice !== undefined) {
        priceFilter.$lte = filter.maxPrice;
      }
      query.basePrice = priceFilter;
    }
    if (filter.search && filter.search.trim().length > 0) {
      query.$text = { $search: filter.search.trim() };
    }

    const sortMap: Record<NonNullable<ProductListFilter['sort']>, Record<string, 1 | -1>> = {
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

    return {
      items: docs.map(mapProduct),
      total,
      page,
      limit,
    };
  }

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

  async updateById(id: string, patch: UpdateProductInput): Promise<Product | null> {
    const setFields: Record<string, unknown> = {};
    const unsetFields: Record<string, 1> = {};

    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) {
        continue;
      }
      if (value === null) {
        unsetFields[key] = 1;
      } else {
        setFields[key] = key === 'slug' && typeof value === 'string' ? value.toLowerCase() : value;
      }
    }

    const updateQuery: Record<string, unknown> = {};
    if (Object.keys(setFields).length > 0) {
      updateQuery.$set = setFields;
    }
    if (Object.keys(unsetFields).length > 0) {
      updateQuery.$unset = unsetFields;
    }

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

  async findVariantById(variantId: string): Promise<ProductVariant | null> {
    const doc = await ProductVariantModel.findById(toObjectId(variantId, 'variantId')).lean();
    return doc ? mapProductVariant(doc) : null;
  }

  async findVariantBySku(sku: string): Promise<ProductVariant | null> {
    const doc = await ProductVariantModel.findOne({ sku: sku.trim().toUpperCase() }).lean();
    return doc ? mapProductVariant(doc) : null;
  }

  async listVariantsByProductId(productId: string): Promise<ProductVariant[]> {
    const docs = await ProductVariantModel.find({
      productId: toObjectId(productId, 'productId'),
    })
      .sort({ createdAt: 1 })
      .lean();
    return docs.map(mapProductVariant);
  }

  async createVariant(input: CreateProductVariantInput): Promise<ProductVariant> {
    try {
      const created = await ProductVariantModel.create({
        ...input,
        productId: toObjectId(input.productId, 'productId'),
        sku: input.sku.trim().toUpperCase(),
      });
      await this.recalculateProductTotalStock(input.productId);
      return mapProductVariant(created.toObject());
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError(`Variant SKU "${input.sku}" already exists`);
      }
      throw error;
    }
  }

  async updateVariantById(
    variantId: string,
    patch: UpdateProductVariantInput,
  ): Promise<ProductVariant | null> {
    const setFields: Record<string, unknown> = {};
    const unsetFields: Record<string, 1> = {};

    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) {
        continue;
      }
      if (value === null) {
        unsetFields[key] = 1;
      } else {
        setFields[key] = key === 'sku' && typeof value === 'string' ? value.toUpperCase() : value;
      }
    }

    const updateQuery: Record<string, unknown> = {};
    if (Object.keys(setFields).length > 0) {
      updateQuery.$set = setFields;
    }
    if (Object.keys(unsetFields).length > 0) {
      updateQuery.$unset = unsetFields;
    }

    try {
      const updated = await ProductVariantModel.findByIdAndUpdate(
        toObjectId(variantId, 'variantId'),
        updateQuery,
        { new: true, runValidators: true },
      ).lean();

      if (!updated) {
        return null;
      }

      await this.recalculateProductTotalStock(updated.productId.toString());
      return mapProductVariant(updated);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError('Variant SKU already exists');
      }
      throw error;
    }
  }

  async deleteVariantById(variantId: string): Promise<boolean> {
    const deleted = await ProductVariantModel.findByIdAndDelete(
      toObjectId(variantId, 'variantId'),
    ).lean();
    if (!deleted) {
      return false;
    }
    await this.recalculateProductTotalStock(deleted.productId.toString());
    return true;
  }

  /**
   * Recomputes and stores the denormalized sum of active variant stocks on the parent product.
   */
  async recalculateProductTotalStock(
    productId: string,
    session?: mongoose.ClientSession,
  ): Promise<number> {
    const productObjectId = toObjectId(productId, 'productId');
    const agg = ProductVariantModel.aggregate<{ totalStock: number }>([
      { $match: { productId: productObjectId, isActive: true } },
      { $group: { _id: null, totalStock: { $sum: '$stock' } } },
    ]);
    if (session) {
      agg.session(session);
    }
    const result = await agg;
    const totalStock = result[0]?.totalStock ?? 0;

    await ProductModel.updateOne(
      { _id: productObjectId },
      { $set: { totalStock } },
      session ? { session } : undefined,
    );

    return totalStock;
  }

  async createStockMovement(input: CreateStockMovementInput): Promise<StockMovement> {
    const created = await StockMovementModel.create({
      productId: toObjectId(input.productId, 'productId'),
      variantId: toObjectId(input.variantId, 'variantId'),
      delta: input.delta,
      reason: input.reason,
      referenceId: input.referenceId,
    });
    return mapStockMovement(created.toObject());
  }

  async listStockMovements(productId: string, limit = 50): Promise<StockMovement[]> {
    const docs = await StockMovementModel.find({
      productId: toObjectId(productId, 'productId'),
    })
      .sort({ createdAt: -1 })
      .limit(Math.max(1, Math.min(200, limit)))
      .lean();
    return docs.map(mapStockMovement);
  }
}
