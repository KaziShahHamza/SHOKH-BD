/**
 * Persistence helpers for ProductVariant and StockMovement MongoDB records.
 * Keeps MongoProductRepository concise and under the 300-line file limit.
 */

import type { ProductVariant, StockMovement } from '@shokh/shared';
import type mongoose from 'mongoose';
import {
  ProductModel,
  ProductVariantModel,
  StockMovementModel,
} from '../../models';
import { ConflictError } from '../errors';
import type {
  CreateProductVariantInput,
  CreateStockMovementInput,
  UpdateProductVariantInput,
} from '../interfaces/product.repository.interface';
import { mapProductVariant, mapStockMovement, toObjectId } from './mappers';

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
}

// --- Total Stock Recalculation ---

/** Recomputes denormalized active variant stock sum on the parent product. */

export async function recalculateProductStock(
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

// --- Variant CRUD ---

export async function findVariantByIdRecord(
  variantId: string,
): Promise<ProductVariant | null> {
  const doc = await ProductVariantModel.findById(
    toObjectId(variantId, 'variantId'),
  ).lean();
  return doc ? mapProductVariant(doc) : null;
}

export async function findVariantBySkuRecord(
  sku: string,
): Promise<ProductVariant | null> {
  const doc = await ProductVariantModel.findOne({
    sku: sku.trim().toUpperCase(),
  }).lean();
  return doc ? mapProductVariant(doc) : null;
}

export async function listVariantsByProduct(
  productId: string,
): Promise<ProductVariant[]> {
  const docs = await ProductVariantModel.find({
    productId: toObjectId(productId, 'productId'),
  })
    .sort({ createdAt: 1 })
    .lean();
  return docs.map(mapProductVariant);
}

export async function createVariantRecord(
  input: CreateProductVariantInput,
): Promise<ProductVariant> {
  try {
    const created = await ProductVariantModel.create({
      ...input,
      productId: toObjectId(input.productId, 'productId'),
      sku: input.sku.trim().toUpperCase(),
    });
    await recalculateProductStock(input.productId);
    return mapProductVariant(created.toObject());
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ConflictError(`Variant SKU "${input.sku}" already exists`);
    }
    throw error;
  }
}

export async function updateVariantRecord(
  variantId: string,
  patch: UpdateProductVariantInput,
): Promise<ProductVariant | null> {
  const setFields: Record<string, unknown> = {};
  const unsetFields: Record<string, 1> = {};

  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    if (value === null) {
      unsetFields[key] = 1;
    } else {
      setFields[key] =
        key === 'sku' && typeof value === 'string'
          ? value.toUpperCase()
          : value;
    }
  }

  const updateQuery: Record<string, unknown> = {};
  if (Object.keys(setFields).length > 0) updateQuery.$set = setFields;
  if (Object.keys(unsetFields).length > 0) updateQuery.$unset = unsetFields;

  try {
    const updated = await ProductVariantModel.findByIdAndUpdate(
      toObjectId(variantId, 'variantId'),
      updateQuery,
      { new: true, runValidators: true },
    ).lean();

    if (!updated) return null;
    await recalculateProductStock(updated.productId.toString());
    return mapProductVariant(updated);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ConflictError('Variant SKU already exists');
    }
    throw error;
  }
}

export async function deleteVariantRecord(variantId: string): Promise<boolean> {
  const deleted = await ProductVariantModel.findByIdAndDelete(
    toObjectId(variantId, 'variantId'),
  ).lean();
  if (!deleted) return false;
  await recalculateProductStock(deleted.productId.toString());
  return true;
}

// --- Stock Movement Audit Logs ---

export async function createStockMovementRecord(
  input: CreateStockMovementInput,
): Promise<StockMovement> {
  const created = await StockMovementModel.create({
    productId: toObjectId(input.productId, 'productId'),
    variantId: toObjectId(input.variantId, 'variantId'),
    delta: input.delta,
    reason: input.reason,
    referenceId: input.referenceId,
  });
  return mapStockMovement(created.toObject());
}

export async function listStockMovementRecords(
  productId: string,
  limit = 50,
): Promise<StockMovement[]> {
  const docs = await StockMovementModel.find({
    productId: toObjectId(productId, 'productId'),
  })
    .sort({ createdAt: -1 })
    .limit(Math.max(1, Math.min(200, limit)))
    .lean();
  return docs.map(mapStockMovement);
}
