/**
 * Mongoose schema and model for the `users` collection.
 * Supports email/password accounts, Google OAuth accounts, and role-based access.
 */

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';
import { USER_ROLES } from '@shokh/shared';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true },
    passwordHash: { type: String },
    googleId: { type: String, unique: true, sparse: true },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'CUSTOMER',
      required: true,
    },
    isEmailVerified: { type: Boolean, default: false, required: true },
  },
  {
    collection: 'users',
    timestamps: true,
  },
);

userSchema.index({ createdAt: -1 });

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const UserModel: Model<UserDocument> =
  (mongoose.models.User as Model<UserDocument> | undefined) ??
  mongoose.model<UserDocument>('User', userSchema);
