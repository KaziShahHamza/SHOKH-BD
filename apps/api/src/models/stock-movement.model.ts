/**
 * Mongoose schema and model for the `stock_movements` collection.
 * Provides an immutable audit trail for every inventory change.
 */

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';
import { STOCK_MOVEMENT_REASONS } from '@shokh/shared';

const stockMovementSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: 'ProductVariant',
      required: true,
      index: true,
    },
    delta: { type: Number, required: true },
    reason: { type: String, enum: STOCK_MOVEMENT_REASONS, required: true },
    referenceId: { type: String },
  },
  {
    collection: 'stock_movements',
    timestamps: { createdAt: true, updatedAt: false },
  },
);

stockMovementSchema.index({ createdAt: -1 });

export type StockMovementDocument = InferSchemaType<
  typeof stockMovementSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const StockMovementModel: Model<StockMovementDocument> =
  (mongoose.models.StockMovement as Model<StockMovementDocument> | undefined) ??
  mongoose.model<StockMovementDocument>('StockMovement', stockMovementSchema);
