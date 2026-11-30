/**
 * Mongoose schema and model for the `phone_flags` collection.
 * Tracks admin COD risk flags for customer phone numbers.
 */

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const phoneFlagSchema = new Schema(
  {
    phone: { type: String, required: true, unique: true, trim: true },
    isFlagged: { type: Boolean, required: true, default: false },
    reason: { type: String, trim: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    collection: 'phone_flags',
    timestamps: true,
  },
);

export type PhoneFlagDocument = InferSchemaType<typeof phoneFlagSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const PhoneFlagModel: Model<PhoneFlagDocument> =
  (mongoose.models.PhoneFlag as Model<PhoneFlagDocument> | undefined) ??
  mongoose.model<PhoneFlagDocument>('PhoneFlag', phoneFlagSchema);
