/**
 * Mongoose schema and model for the `products` collection.
 * Stores catalog metadata, media assets, category specs, and denormalized stock.
 */

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '@shokh/shared';

const productMediaSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['IMAGE', 'YOUTUBE_VIDEO', 'VIDEO_URL'],
      required: true,
    },
    source: {
      type: String,
      enum: ['CLOUDINARY', 'EXTERNAL_URL', 'YOUTUBE'],
      required: true,
    },
    url: { type: String, required: true },
    publicId: { type: String },
    youtubeId: { type: String },
    alt: { type: String },
    isPrimary: { type: Boolean, default: false, required: true },
    sortOrder: { type: Number, default: 0, required: true },
  },
  { _id: false },
);

const productSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    basePrice: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    media: { type: [productMediaSchema], default: [] },
    specs: { type: Map, of: String, default: {} },
    status: {
      type: String,
      enum: PRODUCT_STATUSES,
      default: 'ACTIVE',
      required: true,
      index: true,
    },
    isFeatured: { type: Boolean, default: false, required: true },
    totalStock: { type: Number, default: 0, min: 0, required: true },
  },
  {
    collection: 'products',
    timestamps: true,
  },
);

productSchema.index({ title: 'text', description: 'text' });
productSchema.index({ createdAt: -1 });
productSchema.index({ category: 1, status: 1, basePrice: 1 });

export type ProductDocument = InferSchemaType<typeof productSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ProductModel: Model<ProductDocument> =
  (mongoose.models.Product as Model<ProductDocument> | undefined) ??
  mongoose.model<ProductDocument>('Product', productSchema);
