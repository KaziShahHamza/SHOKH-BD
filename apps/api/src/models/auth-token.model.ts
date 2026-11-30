/**
 * Mongoose schema and model for the `auth_tokens` collection.
 * Stores SHA-256 hashed refresh and password-reset tokens with TTL auto-purge.
 */

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

export const AUTH_TOKEN_TYPES = ['REFRESH', 'PASSWORD_RESET'] as const;
export type AuthTokenType = (typeof AUTH_TOKEN_TYPES)[number];

const authTokenSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: { type: String, enum: AUTH_TOKEN_TYPES, required: true, index: true },
    tokenHash: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
  },
  {
    collection: 'auth_tokens',
    timestamps: { createdAt: true, updatedAt: false },
  },
);

authTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AuthTokenDocument = InferSchemaType<typeof authTokenSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const AuthTokenModel: Model<AuthTokenDocument> =
  (mongoose.models.AuthToken as Model<AuthTokenDocument> | undefined) ??
  mongoose.model<AuthTokenDocument>('AuthToken', authTokenSchema);
