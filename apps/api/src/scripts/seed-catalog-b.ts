// Curated demo T-Shirts and Gifts catalog data for SHOKH seed script.
// Split from seed-data.ts to keep every module under 350 lines.

import type { SeedProduct } from './seed-data';

// --- T-Shirts & Gifts ---

export const SEED_CATALOG_B: SeedProduct[] = [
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
