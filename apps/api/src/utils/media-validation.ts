// Media validation, SSRF host checks, YouTube ID extraction, and Cloudinary
// signed upload signature helpers for product media management.

import crypto from 'node:crypto';
import {
  extractYouTubeVideoId,
  type ProductMedia,
  type ProductMediaInput,
} from '@shokh/shared';
import { env } from '../config/env';
import { BadRequestError } from './http-error';

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^::1$/,
  /\.local$/i,
];

// --- External URL & YouTube Validation ---

function assertSafePublicHttpsUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new BadRequestError(`Invalid media URL: ${rawUrl}`);
  }

  if (parsed.protocol !== 'https:') {
    throw new BadRequestError('Media URLs must use HTTPS');
  }

  const host = parsed.hostname;
  if (PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(host))) {
    throw new BadRequestError('Private or local media hostnames are blocked');
  }

  return parsed;
}

// Normalizes product media items, validates URLs/YouTube IDs, and sets primary.
export function normalizeAndValidateMedia(
  items: ProductMediaInput[],
): ProductMedia[] {
  const normalized: ProductMedia[] = items.map((item, index) => {
    const parsedUrl = assertSafePublicHttpsUrl(item.url);

    if (item.type === 'YOUTUBE_VIDEO') {
      const youtubeId = extractYouTubeVideoId(item.url);
      if (!youtubeId) {
        throw new BadRequestError('Invalid YouTube video URL');
      }
      return {
        id: item.id ?? crypto.randomUUID(),
        type: 'YOUTUBE_VIDEO',
        source: 'YOUTUBE',
        url: item.url.trim(),
        youtubeId,
        ...(item.alt ? { alt: item.alt } : {}),
        isPrimary: item.isPrimary,
        sortOrder: item.sortOrder ?? index,
      };
    }

    if (
      item.source === 'CLOUDINARY' &&
      !parsedUrl.hostname.endsWith('cloudinary.com')
    ) {
      throw new BadRequestError(
        'CLOUDINARY media items must use a cloudinary.com URL',
      );
    }

    return {
      id: item.id ?? crypto.randomUUID(),
      type: item.type,
      source: item.source,
      url: item.url.trim(),
      ...(item.publicId ? { publicId: item.publicId } : {}),
      ...(item.alt ? { alt: item.alt } : {}),
      isPrimary: item.isPrimary,
      sortOrder: item.sortOrder ?? index,
    };
  });

  normalized.sort((a, b) => a.sortOrder - b.sortOrder);

  let foundPrimary = false;
  for (const media of normalized) {
    if (media.isPrimary && !foundPrimary) {
      foundPrimary = true;
    } else {
      media.isPrimary = false;
    }
  }

  if (!foundPrimary && normalized.length > 0) {
    const firstImage = normalized.find((m) => m.type === 'IMAGE');
    if (firstImage) {
      firstImage.isPrimary = true;
    } else if (normalized[0]) {
      normalized[0].isPrimary = true;
    }
  }

  return normalized;
}

// --- Cloudinary Signed Upload Signature ---

export interface CloudinarySignaturePayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

// Generates a short-lived Cloudinary signed upload payload for admin uploads.
export function createCloudinaryUploadSignature(
  folder = 'shokh/products',
): CloudinarySignaturePayload {
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new BadRequestError(
      'Cloudinary credentials are not configured on this server',
    );
  }

  const sanitizedFolder = folder
    .trim()
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/^\/+|\/+$/g, '');
  const targetFolder = sanitizedFolder || 'shokh/products';
  const timestamp = Math.floor(Date.now() / 1000);

  const stringToSign = `folder=${targetFolder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
  const signature = crypto
    .createHash('sha1')
    .update(stringToSign)
    .digest('hex');

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    folder: targetFolder,
    signature,
  };
}
