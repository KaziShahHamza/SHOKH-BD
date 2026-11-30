/**
 * Persistence helpers for StoreSettings and COD PhoneFlag records.
 * Keeps MongoOrderRepository focused on transactional order lifecycle logic.
 */

import type { PhoneFlag, StoreSettings } from '@shokh/shared';
import { PhoneFlagModel, StoreSettingsModel } from '../../models';
import type {
  UpdateStoreSettingsInput,
  UpsertPhoneFlagInput,
} from '../interfaces/order.repository.interface';
import { mapPhoneFlag, mapStoreSettings, toObjectId } from './mappers';

// --- Store Settings Persistence ---

export async function getDefaultStoreSettings(): Promise<StoreSettings> {
  const doc = await StoreSettingsModel.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default' } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
  return mapStoreSettings(doc);
}

export async function upsertDefaultStoreSettings(
  patch: UpdateStoreSettingsInput,
): Promise<StoreSettings> {
  const doc = await StoreSettingsModel.findOneAndUpdate(
    { key: 'default' },
    { $set: patch, $setOnInsert: { key: 'default' } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  return mapStoreSettings(doc);
}

// --- COD Risk Phone Flag Persistence ---

export async function findPhoneFlagByPhone(
  phone: string,
): Promise<PhoneFlag | null> {
  const doc = await PhoneFlagModel.findOne({ phone: phone.trim() }).lean();
  return doc ? mapPhoneFlag(doc) : null;
}

export async function upsertPhoneFlagRecord(
  input: UpsertPhoneFlagInput,
): Promise<PhoneFlag> {
  const doc = await PhoneFlagModel.findOneAndUpdate(
    { phone: input.phone.trim() },
    {
      $set: {
        isFlagged: input.isFlagged,
        reason: input.reason,
        updatedBy: toObjectId(input.updatedBy, 'updatedBy'),
      },
    },
    { upsert: true, new: true, runValidators: true },
  ).lean();
  return mapPhoneFlag(doc);
}

export async function listAllPhoneFlags(): Promise<PhoneFlag[]> {
  const docs = await PhoneFlagModel.find().sort({ updatedAt: -1 }).lean();
  return docs.map(mapPhoneFlag);
}
