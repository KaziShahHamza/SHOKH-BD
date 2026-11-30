/**
 * MongoDB implementation of IUserRepository using Mongoose models.
 * Handles user persistence, saved BD addresses, and hashed auth tokens.
 */

import type { Address } from '@shokh/shared';
import { AddressModel, AuthTokenModel, UserModel } from '../../models';
import { ConflictError } from '../errors';
import type {
  AuthTokenRecord,
  AuthTokenType,
  CreateAddressInput,
  CreateAuthTokenInput,
  CreateUserInput,
  IUserRepository,
  UpdateAddressInput,
  UpdateUserInput,
  UserAuthRecord,
} from '../interfaces/user.repository.interface';
import { mapAddress, mapAuthToken, mapUser, toObjectId } from './mappers';

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
}

/**
 * Mongoose-backed implementation of IUserRepository.
 */
export class MongoUserRepository implements IUserRepository {
  async findById(id: string): Promise<UserAuthRecord | null> {
    const doc = await UserModel.findById(toObjectId(id, 'userId')).lean();
    return doc ? mapUser(doc) : null;
  }

  async findByEmail(email: string): Promise<UserAuthRecord | null> {
    const doc = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).lean();
    return doc ? mapUser(doc) : null;
  }

  async findByGoogleId(googleId: string): Promise<UserAuthRecord | null> {
    const doc = await UserModel.findOne({ googleId }).lean();
    return doc ? mapUser(doc) : null;
  }

  async create(input: CreateUserInput): Promise<UserAuthRecord> {
    try {
      const created = await UserModel.create({
        name: input.name,
        email: input.email.trim().toLowerCase(),
        phone: input.phone,
        passwordHash: input.passwordHash,
        googleId: input.googleId,
        role: input.role ?? 'CUSTOMER',
        isEmailVerified: input.isEmailVerified ?? false,
      });
      return mapUser(created.toObject());
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError(
          'A user with this email or Google account already exists',
        );
      }
      throw error;
    }
  }

  async updateById(
    id: string,
    patch: UpdateUserInput,
  ): Promise<UserAuthRecord | null> {
    const updated = await UserModel.findByIdAndUpdate(
      toObjectId(id, 'userId'),
      { $set: patch },
      { new: true, runValidators: true },
    ).lean();
    return updated ? mapUser(updated) : null;
  }

  async listAddresses(userId: string): Promise<Address[]> {
    const docs = await AddressModel.find({
      userId: toObjectId(userId, 'userId'),
    })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();
    return docs.map(mapAddress);
  }

  async findAddressById(id: string, userId: string): Promise<Address | null> {
    const doc = await AddressModel.findOne({
      _id: toObjectId(id, 'addressId'),
      userId: toObjectId(userId, 'userId'),
    }).lean();
    return doc ? mapAddress(doc) : null;
  }

  async createAddress(
    userId: string,
    input: CreateAddressInput,
  ): Promise<Address> {
    const userObjectId = toObjectId(userId, 'userId');
    if (input.isDefault) {
      await AddressModel.updateMany(
        { userId: userObjectId },
        { $set: { isDefault: false } },
      );
    }
    const created = await AddressModel.create({
      ...input,
      userId: userObjectId,
      isDefault: input.isDefault ?? false,
    });
    return mapAddress(created.toObject());
  }

  async updateAddress(
    id: string,
    userId: string,
    patch: UpdateAddressInput,
  ): Promise<Address | null> {
    const addressObjectId = toObjectId(id, 'addressId');
    const userObjectId = toObjectId(userId, 'userId');

    if (patch.isDefault) {
      await AddressModel.updateMany(
        { userId: userObjectId, _id: { $ne: addressObjectId } },
        { $set: { isDefault: false } },
      );
    }

    const updated = await AddressModel.findOneAndUpdate(
      { _id: addressObjectId, userId: userObjectId },
      { $set: patch },
      { new: true, runValidators: true },
    ).lean();
    return updated ? mapAddress(updated) : null;
  }

  async deleteAddress(id: string, userId: string): Promise<boolean> {
    const res = await AddressModel.deleteOne({
      _id: toObjectId(id, 'addressId'),
      userId: toObjectId(userId, 'userId'),
    });
    return res.deletedCount > 0;
  }

  async createAuthToken(input: CreateAuthTokenInput): Promise<AuthTokenRecord> {
    const created = await AuthTokenModel.create({
      userId: toObjectId(input.userId, 'userId'),
      type: input.type,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
    });
    return mapAuthToken(created.toObject());
  }

  async findValidAuthToken(
    type: AuthTokenType,
    tokenHash: string,
  ): Promise<AuthTokenRecord | null> {
    const doc = await AuthTokenModel.findOne({
      type,
      tokenHash,
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    }).lean();
    return doc ? mapAuthToken(doc) : null;
  }

  async revokeAuthToken(id: string): Promise<void> {
    await AuthTokenModel.updateOne(
      { _id: toObjectId(id, 'tokenId') },
      { $set: { revokedAt: new Date() } },
    );
  }

  async revokeAllUserTokens(
    userId: string,
    type?: AuthTokenType,
  ): Promise<void> {
    const filter: Record<string, unknown> = {
      userId: toObjectId(userId, 'userId'),
      revokedAt: { $exists: false },
    };
    if (type) {
      filter.type = type;
    }
    await AuthTokenModel.updateMany(filter, {
      $set: { revokedAt: new Date() },
    });
  }
}
