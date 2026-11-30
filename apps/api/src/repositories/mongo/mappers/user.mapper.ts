/**
 * Domain mappers for User, Address, and AuthToken Mongoose documents.
 * Strips Mongoose internals and exposes opaque string IDs.
 */

import type { Address } from '@shokh/shared';
import type {
  AuthTokenRecord,
  AuthTokenType,
  UserAuthRecord,
} from '../../interfaces/user.repository.interface';
import { toIsoString, type IdLike } from './common.mapper';

// --- User & Address Mappers ---

export function mapUser(doc: {
  _id: IdLike;
  name: string;
  email: string;
  phone?: string | null;
  passwordHash?: string | null;
  googleId?: string | null;
  role: UserAuthRecord['role'];
  isEmailVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}): UserAuthRecord {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    ...(doc.phone ? { phone: doc.phone } : {}),
    ...(doc.passwordHash ? { passwordHash: doc.passwordHash } : {}),
    ...(doc.googleId ? { googleId: doc.googleId } : {}),
    role: doc.role,
    isEmailVerified: doc.isEmailVerified,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

export function mapAddress(doc: {
  _id: IdLike;
  userId: IdLike;
  label: string;
  recipientName: string;
  phone: string;
  division: Address['division'];
  district: string;
  addressLine: string;
  isDefault: boolean;
}): Address {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    label: doc.label,
    recipientName: doc.recipientName,
    phone: doc.phone,
    division: doc.division,
    district: doc.district,
    addressLine: doc.addressLine,
    isDefault: doc.isDefault,
  };
}

// --- Auth Token Mapper ---

export function mapAuthToken(doc: {
  _id: IdLike;
  userId: IdLike;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date | null;
  createdAt?: Date;
}): AuthTokenRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    type: doc.type,
    tokenHash: doc.tokenHash,
    expiresAt: toIsoString(doc.expiresAt),
    ...(doc.revokedAt ? { revokedAt: toIsoString(doc.revokedAt) } : {}),
    createdAt: toIsoString(doc.createdAt),
  };
}
