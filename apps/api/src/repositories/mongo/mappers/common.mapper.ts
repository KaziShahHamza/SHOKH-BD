/**
 * Shared conversion helpers for MongoDB repository mappers.
 * Normalizes ObjectIds, Mongoose Maps, and Dates into opaque primitives.
 */

import mongoose from 'mongoose';
import { InvalidReferenceError } from '../../errors';

export type IdLike = mongoose.Types.ObjectId | string;

// --- ID & Record Normalization ---

/** Validates and converts an opaque string ID into a MongoDB ObjectId. */

export function toObjectId(
  id: string,
  fieldName = 'id',
): mongoose.Types.ObjectId {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new InvalidReferenceError(`Invalid ${fieldName}: ${id}`);
  }
  return new mongoose.Types.ObjectId(id);
}

/** Normalizes a Mongoose Map or plain object into a plain string record. */
export function toStringRecord(
  value: Map<string, string> | Record<string, string> | undefined,
): Record<string, string> {
  if (!value) {
    return {};
  }
  if (value instanceof Map) {
    return Object.fromEntries(value.entries());
  }
  return { ...value };
}

/** Converts a Date or date string into an ISO-8601 timestamp string. */
export function toIsoString(value: Date | string | undefined): string {
  if (!value) {
    return new Date(0).toISOString();
  }
  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}
