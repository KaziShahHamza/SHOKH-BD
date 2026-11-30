/**
 * Repository interface for users, saved Bangladesh addresses, and auth tokens.
 * Exposes opaque string IDs so services remain independent of MongoDB/ObjectId.
 */

import type { Address, BdDivision, User, UserRole } from '@shokh/shared';

export type AuthTokenType = 'REFRESH' | 'PASSWORD_RESET';

export interface UserAuthRecord extends User {
  passwordHash?: string;
  googleId?: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  googleId?: string;
  role?: UserRole;
  isEmailVerified?: boolean;
}

export interface UpdateUserInput {
  name?: string;
  phone?: string;
  passwordHash?: string;
  googleId?: string;
  role?: UserRole;
  isEmailVerified?: boolean;
}

export interface CreateAddressInput {
  label: string;
  recipientName: string;
  phone: string;
  division: BdDivision;
  district: string;
  addressLine: string;
  isDefault?: boolean;
}

export interface UpdateAddressInput {
  label?: string;
  recipientName?: string;
  phone?: string;
  division?: BdDivision;
  district?: string;
  addressLine?: string;
  isDefault?: boolean;
}

export interface AuthTokenRecord {
  id: string;
  userId: string;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: string;
  revokedAt?: string;
  createdAt: string;
}

export interface CreateAuthTokenInput {
  userId: string;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: Date;
}

export interface IUserRepository {
  findById(id: string): Promise<UserAuthRecord | null>;
  findByEmail(email: string): Promise<UserAuthRecord | null>;
  findByGoogleId(googleId: string): Promise<UserAuthRecord | null>;
  create(input: CreateUserInput): Promise<UserAuthRecord>;
  updateById(
    id: string,
    patch: UpdateUserInput,
  ): Promise<UserAuthRecord | null>;

  listAddresses(userId: string): Promise<Address[]>;
  findAddressById(id: string, userId: string): Promise<Address | null>;
  createAddress(userId: string, input: CreateAddressInput): Promise<Address>;
  updateAddress(
    id: string,
    userId: string,
    patch: UpdateAddressInput,
  ): Promise<Address | null>;
  deleteAddress(id: string, userId: string): Promise<boolean>;

  createAuthToken(input: CreateAuthTokenInput): Promise<AuthTokenRecord>;
  findValidAuthToken(
    type: AuthTokenType,
    tokenHash: string,
  ): Promise<AuthTokenRecord | null>;
  revokeAuthToken(id: string): Promise<void>;
  revokeAllUserTokens(userId: string, type?: AuthTokenType): Promise<void>;
}
