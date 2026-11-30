// Curated demo catalog data (Watches, Glasses, T-Shirts, Gifts) for SHOKH seed script.
// Uses royalty-free Unsplash photography and realistic Bangladesh BDT pricing.

import type { ProductCategory, ProductMedia } from '@shokh/shared';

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

export const SEED_PRODUCTS: SeedProduct[] = [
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
  {
    title: 'Heavyweight 220 GSM Boxy Tee',
    slug: 'heavyweight-220-gsm-boxy-tee',
    category: 'tshirts',
    description:
      'Structured 220 GSM 100% combed cotton crewneck t-shirt with a relaxed boxy silhouette tailored for humid Bangladesh weather.',
    basePrice: 890,
    isFeatured: true,
    specs: {
      Fabric: '100% Combed Ring-Spun Cotton',
      Weight: '220 GSM Heavyweight',
      Fit: 'Relaxed Boxy Drop-Shoulder',
      Collar: '1-Inch Ribbed Crewneck',
    },
    media: [
      {
        id: 'tee-1',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80',
        alt: 'Heavyweight 220 GSM Boxy Tee Off-White',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'tee-2',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
        alt: 'Heavyweight 220 GSM Boxy Tee Charcoal',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'TEE-BXY-WHT-M',
        attributes: { Color: 'Porcelain White', Size: 'M' },
        stock: 15,
        lowStockThreshold: 5,
        imageUrl:
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80',
      },
      {
        sku: 'TEE-BXY-BLK-L',
        attributes: { Color: 'Charcoal Black', Size: 'L' },
        stock: 12,
        lowStockThreshold: 5,
        imageUrl:
          'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
      },
    ],
  },
  {
    title: 'Supima Crewneck Tee — Slate',
    slug: 'supima-crewneck-tee-slate',
    category: 'tshirts',
    description:
      'Silky-soft 190 GSM Supima cotton everyday crewneck with pre-shrunk finish.',
    basePrice: 790,
    isFeatured: false,
    specs: {
      Fabric: '100% Supima Cotton',
      Weight: '190 GSM',
      Fit: 'Tailored Regular',
    },
    media: [
      {
        id: 'sup-1',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80',
        alt: 'Supima Crewneck Tee Slate',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'TEE-SUP-SLT-M',
        attributes: { Color: 'Slate', Size: 'M' },
        stock: 16,
        lowStockThreshold: 5,
      },
    ],
  },
  {
    title: 'Curated Monochrome Gift Set',
    slug: 'curated-monochrome-gift-set',
    category: 'gift',
    description:
      'Signature SHOKH matte black presentation box pairing a minimalist cardholder, rollerball pen, and ceramic desk coaster.',
    basePrice: 1650,
    compareAtPrice: 1950,
    isFeatured: true,
    specs: {
      Contents: 'Leather Cardholder, Metal Pen, Matte Coaster',
      Packaging: 'Rigid Magnetic Monochrome Gift Box',
      'Gift Note': 'Complimentary Printed Card Included',
    },
    media: [
      {
        id: 'gft-1',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1000&q=80',
        alt: 'Curated Monochrome Gift Set',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'GFT-MNC-01',
        attributes: { Edition: 'Obsidian Box' },
        stock: 10,
        lowStockThreshold: 5,
      },
    ],
  },
  {
    title: '1:64 Diecast Collector GT',
    slug: '1-64-diecast-collector-gt',
    category: 'gift',
    description:
      'Precision 1:64 scale alloy diecast collector model with acrylic display case — limited stock.',
    basePrice: 1550,
    isFeatured: false,
    specs: {
      Scale: '1:64 Diecast Alloy',
      Display: 'Clear Acrylic Dust Cover Included',
      Edition: 'Collector Series',
    },
    media: [
      {
        id: 'gft-2',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1000&q=80',
        alt: '1:64 Diecast Collector GT',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'GFT-DCT-01',
        attributes: { Color: 'Graphite Metallic' },
        stock: 3,
        lowStockThreshold: 5,
      },
    ],
  },
];
