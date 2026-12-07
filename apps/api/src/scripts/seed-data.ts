// Curated demo catalog data (Watches, Glasses, T-Shirts, Gifts) for SHOKH seed script.
// Uses royalty-free Unsplash photography and realistic Bangladesh BDT pricing.

import type { ProductCategory, ProductMedia } from '@shokh/shared';
import { SEED_CATALOG_B } from './seed-catalog-b';
import { SEED_CATALOG_C } from './seed-catalog-c';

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

// --- Demo Catalog (8 Products across 4 Categories) ---

const SEED_CATALOG_A: SeedProduct[] = [
  {
    title: 'Minimalist Matte Chrono 40mm',
    slug: 'minimalist-matte-chrono-40mm',
    category: 'watches',
    description:
      'Brushed 316L stainless steel case with Japanese Miyota quartz chronograph movement and sapphire-coated mineral glass. Engineered for everyday wear in Bangladesh with quick-release straps and monochrome gift-ready packaging.',
    basePrice: 2450,
    compareAtPrice: 2900,
    isFeatured: true,
    specs: {
      'Case Diameter': '40mm (10.2mm Slim Profile)',
      'Case Material': 'Brushed 316L Stainless Steel',
      Movement: 'Japanese Miyota JS25 Quartz Chronograph',
      Glass: 'Sapphire-Coated Mineral Crystal',
      'Water Resistance': '3ATM (Splash & Rain Resistant)',
      Warranty: '1-Year Movement Warranty',
    },
    media: [
      {
        id: 'chrono-1',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
        alt: 'Minimalist Matte Chrono 40mm Obsidian Black',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'chrono-2',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1000&q=80',
        alt: 'Minimalist Matte Chrono Brushed Silver',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        id: 'chrono-3',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=1000&q=80',
        alt: 'Minimalist Matte Chrono Side Dial',
        isPrimary: false,
        sortOrder: 2,
      },
      {
        id: 'chrono-vid',
        type: 'YOUTUBE_VIDEO',
        source: 'YOUTUBE',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        youtubeId: 'dQw4w9WgXcQ',
        alt: 'Chrono Lookbook Video',
        isPrimary: false,
        sortOrder: 3,
      },
    ],
    variants: [
      {
        sku: 'WTC-CHR-BLK',
        attributes: { Color: 'Obsidian Black', Strap: 'Matte Steel' },
        stock: 18,
        lowStockThreshold: 5,
        imageUrl:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
      },
      {
        sku: 'WTC-CHR-SLV',
        attributes: { Color: 'Brushed Silver', Strap: 'Matte Steel' },
        stock: 12,
        lowStockThreshold: 5,
        imageUrl:
          'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1000&q=80',
      },
      {
        sku: 'WTC-CHR-LTH',
        attributes: { Color: 'Obsidian Black', Strap: 'Black Leather' },
        priceOverride: 2590,
        stock: 9,
        lowStockThreshold: 5,
        imageUrl:
          'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=1000&q=80',
      },
    ],
  },
  {
    title: 'Steel Mesh Field Watch 38mm',
    slug: 'steel-mesh-field-watch-38mm',
    category: 'watches',
    description:
      'Ultra-clean 38mm field watch with Milanese stainless steel mesh bracelet and luminous minimalist indices.',
    basePrice: 2890,
    isFeatured: false,
    specs: {
      'Case Diameter': '38mm',
      Strap: '20mm Milanese Steel Mesh',
      Movement: 'Japanese Quartz 3-Hand',
      'Water Resistance': '3ATM',
    },
    media: [
      {
        id: 'mesh-1',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1000&q=80',
        alt: 'Steel Mesh Field Watch 38mm',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'WTC-MSH-38',
        attributes: { Color: 'Slate Grey' },
        stock: 14,
        lowStockThreshold: 5,
        imageUrl:
          'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1000&q=80',
      },
    ],
  },
  {
    title: 'Acetate Square UV400 Frame',
    slug: 'acetate-square-uv400-frame',
    category: 'glasses',
    description:
      'Hand-finished optical-grade acetate sunglasses featuring polarized UV400 lenses and five-barrel stainless steel hinges.',
    basePrice: 1190,
    compareAtPrice: 1400,
    isFeatured: true,
    specs: {
      'Frame Material': 'Italian Cellulose Acetate',
      'Lens Protection': '100% UV400 Polarized',
      Hinges: '5-Barrel Stainless Steel',
      Included: 'Hard Case & Microfiber Cloth',
    },
    media: [
      {
        id: 'gls-1',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80',
        alt: 'Acetate Square UV400 Frame Matte Black',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'gls-2',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80',
        alt: 'Acetate Square UV400 Tortoise',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'GLS-SQ-BLK',
        attributes: { Finish: 'Matte Black' },
        stock: 20,
        lowStockThreshold: 5,
        imageUrl:
          'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80',
      },
      {
        sku: 'GLS-SQ-TRT',
        attributes: { Finish: 'Dark Tortoise' },
        stock: 8,
        lowStockThreshold: 5,
        imageUrl:
          'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80',
      },
    ],
  },
  {
    title: 'Titanium Wire Aviator UV400',
    slug: 'titanium-wire-aviator-uv400',
    category: 'glasses',
    description:
      'Featherweight brushed titanium wire frame with anti-reflective green-tint UV400 lenses.',
    basePrice: 1450,
    isFeatured: false,
    specs: {
      'Frame Material': 'Brushed Titanium Alloy',
      Weight: '19g Ultra-Light',
      'Lens Protection': 'UV400 Anti-Reflective',
    },
    media: [
      {
        id: 'avi-1',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=1000&q=80',
        alt: 'Titanium Wire Aviator UV400',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'GLS-AVI-GLD',
        attributes: { Finish: 'Brushed Gold' },
        stock: 11,
        lowStockThreshold: 5,
      },
    ],
  },
];

export const SEED_PRODUCTS: SeedProduct[] = [
  ...SEED_CATALOG_A,
  ...SEED_CATALOG_B,
  ...SEED_CATALOG_C,
];
