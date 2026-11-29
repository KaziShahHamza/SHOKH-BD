import { z } from 'zod';
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '../constants/store';

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']);
const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts and validates an 11-character YouTube video ID from standard, short, or Shorts URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl.trim());
    if (url.protocol !== 'https:' || !YOUTUBE_HOSTS.has(url.hostname)) {
      return null;
    }

    let candidate: string | null = null;
    if (url.hostname === 'youtu.be') {
      candidate = url.pathname.slice(1).split('/')[0] ?? null;
    } else if (url.pathname === '/watch') {
      candidate = url.searchParams.get('v');
    } else if (url.pathname.startsWith('/shorts/') || url.pathname.startsWith('/embed/')) {
      candidate = url.pathname.split('/')[2] ?? null;
    }

    return candidate && YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export const safeHttpsUrlSchema = z
  .string()
  .trim()
  .url('Must be a valid URL')
  .refine((val) => {
    try {
      return new URL(val).protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Only HTTPS URLs are allowed');

export const productMediaSchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    type: z.enum(['IMAGE', 'YOUTUBE_VIDEO', 'VIDEO_URL']),
    source: z.enum(['CLOUDINARY', 'EXTERNAL_URL', 'YOUTUBE']),
    url: safeHttpsUrlSchema,
    publicId: z.string().trim().max(256).optional(),
    youtubeId: z.string().trim().regex(YOUTUBE_ID_REGEX).optional(),
    alt: z.string().trim().max(160).optional(),
    isPrimary: z.boolean().default(false),
    sortOrder: z.number().int().min(0).max(100).default(0),
  })
  .refine(
    (media) => media.type !== 'YOUTUBE_VIDEO' || extractYouTubeVideoId(media.url) !== null,
    { message: 'Invalid YouTube video URL', path: ['url'] },
  );

export const productVariantInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  sku: z.string().trim().min(2).max(64),
  attributes: z.record(z.string().trim().min(1).max(40), z.string().trim().min(1).max(80)),
  priceOverride: z.number().int().min(1).max(1_000_000).optional(),
  stock: z.number().int().min(0).max(100_000),
  lowStockThreshold: z.number().int().min(0).max(10_000).default(5),
  imageUrl: safeHttpsUrlSchema.optional(),
  isActive: z.boolean().default(true),
});

export const createProductSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens')
    .max(180)
    .optional(),
  category: z.enum(PRODUCT_CATEGORIES),
  description: z.string().trim().min(10).max(10_000),
  basePrice: z.number().int().min(1).max(1_000_000),
  compareAtPrice: z.number().int().min(1).max(1_000_000).optional(),
  media: z.array(productMediaSchema).min(1, 'At least one product media item is required').max(20),
  specs: z.record(z.string().trim().min(1).max(60), z.string().trim().min(1).max(200)).default({}),
  status: z.enum(PRODUCT_STATUSES).default('ACTIVE'),
  isFeatured: z.boolean().default(false),
  variants: z.array(productVariantInputSchema).min(1, 'At least one variant is required').max(50),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  search: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  inStock: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc']).optional().default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

export type ProductMediaInput = z.infer<typeof productMediaSchema>;
export type ProductVariantInput = z.infer<typeof productVariantInputSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
