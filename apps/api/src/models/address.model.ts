/**
 * Mongoose schema and model for the `addresses` collection.
 * Stores saved Bangladesh delivery addresses for logged-in customers.
 */

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';
import { BD_DIVISIONS } from '@shokh/shared';

// --- Address Schema Definition ---

const addressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    recipientName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    division: {
      type: String,
      enum: BD_DIVISIONS,
      required: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
    },
    addressLine: {
      type: String,
      required: true,
      trim: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  {
    collection: 'addresses',
    timestamps: true,
  },
);

// --- Model Export ---

export type AddressDocument = InferSchemaType<typeof addressSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const AddressModel: Model<AddressDocument> =
  (mongoose.models.Address as Model<AddressDocument> | undefined) ??
  mongoose.model<AddressDocument>('Address', addressSchema);
