// Aggregated 20-product Bangladesh-context demo catalog (5 per category) for SEVEN WEAR.
// Combines Watches, Glasses, T-Shirts, and Gifts with unique multi-image media and demo videos.

import type { ProductCategory, ProductMedia } from '@shokh/shared';
import { SEED_CATALOG_B } from './seed-catalog-b';
import { SEED_CATALOG_C } from './seed-catalog-c';
import { SEED_CATALOG_GLASSES } from './seed-catalog-glasses';
import { SEED_CATALOG_WATCHES } from './seed-catalog-watches';

export interface SeedVariant {
  sku: string;
  attributes: Record<string, string>;
  priceOverride?: number;
  stock: number;
  lowStockThreshold: number;
  imageUrl?: string;
}

export interface SeedProduct {
  title: string;
  slug: string;
  category: ProductCategory;
  description: string;
  basePrice: number;
  compareAtPrice?: number;
  isFeatured: boolean;
  specs: Record<string, string>;
  media: ProductMedia[];
  variants: SeedVariant[];
}

export const SEED_PRODUCTS: SeedProduct[] = [
  ...SEED_CATALOG_WATCHES,
  ...SEED_CATALOG_GLASSES,
  ...SEED_CATALOG_B,
  ...SEED_CATALOG_C,
];
