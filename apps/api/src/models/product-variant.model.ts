/**
 * Mongoose schema and model for the `product_variants` collection.
 * Tracks SKU-level attributes, optional price overrides, and atomic stock counts.
 */

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const productVariantSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    attributes: { type: Map, of: String, default: {} },
    priceOverride: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, required: true, min: 0, default: 5 },
    imageUrl: { type: String },
    isActive: { type: Boolean, default: true, required: true },
  },
  {
    collection: 'product_variants',
    timestamps: true,
  },
);

productVariantSchema.index({ productId: 1, isActive: 1 });

export type ProductVariantDocument = InferSchemaType<
  typeof productVariantSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const ProductVariantModel: Model<ProductVariantDocument> =
  (mongoose.models.ProductVariant as
    Model<ProductVariantDocument> | undefined) ??
  mongoose.model<ProductVariantDocument>(
    'ProductVariant',
    productVariantSchema,
  );
