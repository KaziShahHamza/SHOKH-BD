/**
 * Mongoose schema and model for the `store_settings` collection.
 * Persists singleton storefront configuration such as BD shipping rates and announcements.
 */

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';
import { DEFAULT_STORE_SETTINGS } from '@shokh/shared';

const storeSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    insideDhakaFee: {
      type: Number,
      required: true,
      min: 0,
      default: DEFAULT_STORE_SETTINGS.insideDhakaFee,
    },
    outsideDhakaFee: {
      type: Number,
      required: true,
      min: 0,
      default: DEFAULT_STORE_SETTINGS.outsideDhakaFee,
    },
    freeShippingThreshold: {
      type: Number,
      min: 0,
      default: DEFAULT_STORE_SETTINGS.freeShippingThreshold,
    },
    announcementText: {
      type: String,
      required: true,
      default: DEFAULT_STORE_SETTINGS.announcementText,
    },
    adminOrderEmail: { type: String, trim: true, lowercase: true, default: '' },
  },
  {
    collection: 'store_settings',
    timestamps: true,
  },
);

export type StoreSettingsDocument = InferSchemaType<
  typeof storeSettingsSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const StoreSettingsModel: Model<StoreSettingsDocument> =
  (mongoose.models.StoreSettings as Model<StoreSettingsDocument> | undefined) ??
  mongoose.model<StoreSettingsDocument>('StoreSettings', storeSettingsSchema);
