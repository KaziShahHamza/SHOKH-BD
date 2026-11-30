// In-memory IUserRepository implementation for API security tests.
// Stores users, saved BD addresses, and hashed auth tokens in memory.

import crypto from 'node:crypto';
import type { Address } from '@shokh/shared';
import {
  ConflictError,
  type AuthTokenRecord,
  type AuthTokenType,
  type CreateAddressInput,
  type CreateAuthTokenInput,
  type CreateUserInput,
  type IUserRepository,
  type UpdateAddressInput,
  type UpdateUserInput,
  type UserAuthRecord,
} from '../../src/repositories';

function newId(): string {
  return crypto.randomBytes(12).toString('hex');
}

export class InMemoryUserRepository implements IUserRepository {
  private users = new Map<string, UserAuthRecord>();
  private addresses = new Map<string, Address>();
  private tokens = new Map<string, AuthTokenRecord>();

  async findById(id: string) {
    return this.users.get(id) ?? null;
  }

  async findByEmail(email: string) {
    const target = email.trim().toLowerCase();
    for (const user of this.users.values()) {
      if (user.email === target) return user;
    }
    return null;
  }

  async findByGoogleId(googleId: string) {
    for (const user of this.users.values()) {
      if (user.googleId === googleId) return user;
    }
    return null;
  }

  async create(input: CreateUserInput): Promise<UserAuthRecord> {
    const existing = await this.findByEmail(input.email);
    if (existing) throw new ConflictError('Email already exists');

    const now = new Date().toISOString();
    const record: UserAuthRecord = {
      id: newId(),
      name: input.name,
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      passwordHash: input.passwordHash,
      googleId: input.googleId,
      role: input.role ?? 'CUSTOMER',
      isEmailVerified: input.isEmailVerified ?? false,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(record.id, record);
    return record;
  }

  async updateById(id: string, patch: UpdateUserInput) {
    const current = this.users.get(id);
    if (!current) return null;
    const updated = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, updated);
    return updated;
  }

  async listAddresses(userId: string) {
    return [...this.addresses.values()].filter((a) => a.userId === userId);
  }

  async findAddressById(id: string, userId: string) {
    const addr = this.addresses.get(id);
    return addr && addr.userId === userId ? addr : null;
  }

  async createAddress(userId: string, input: CreateAddressInput) {
    const addr: Address = {
      id: newId(),
      userId,
      ...input,
      isDefault: input.isDefault ?? false,
    };
    this.addresses.set(addr.id, addr);
    return addr;
  }

  async updateAddress(id: string, userId: string, patch: UpdateAddressInput) {
    const addr = this.addresses.get(id);
    if (!addr || addr.userId !== userId) return null;
    const updated = { ...addr, ...patch };
    this.addresses.set(id, updated);
    return updated;
  }

  async deleteAddress(id: string, userId: string) {
    const addr = this.addresses.get(id);
    if (!addr || addr.userId !== userId) return false;
    return this.addresses.delete(id);
  }

  async createAuthToken(input: CreateAuthTokenInput): Promise<AuthTokenRecord> {
    const record: AuthTokenRecord = {
      id: newId(),
      userId: input.userId,
      type: input.type,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    };
    this.tokens.set(record.id, record);
    return record;
  }

  async findValidAuthToken(type: AuthTokenType, tokenHash: string) {
    const now = Date.now();
    for (const token of this.tokens.values()) {
      if (
        token.type === type &&
        token.tokenHash === tokenHash &&
        !token.revokedAt &&
        new Date(token.expiresAt).getTime() > now
      ) {
        return token;
      }
    }
    return null;
  }

  async revokeAuthToken(id: string) {
    const token = this.tokens.get(id);
    if (token) {
      this.tokens.set(id, { ...token, revokedAt: new Date().toISOString() });
    }
  }

  async revokeAllUserTokens(userId: string, type?: AuthTokenType) {
    const now = new Date().toISOString();
    for (const [id, token] of this.tokens.entries()) {
      if (token.userId === userId && (!type || token.type === type)) {
        this.tokens.set(id, { ...token, revokedAt: now });
      }
    }
  }
}
