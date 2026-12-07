// Curated 5 Glasses demo catalog for SEVEN WEAR Bangladesh.
// Each product has 2 unique product-only images, detailed specs, and BD BDT pricing.

import type { SeedProduct } from './seed-data';

export const SEED_CATALOG_GLASSES: SeedProduct[] = [
  {
    title: 'Acetate Square UV400 Frame',
    slug: 'acetate-square-uv400-frame',
    category: 'glasses',
    description:
      'Hand-polished optical-grade acetate square sunglasses with polarized UV400 lenses. Cuts harsh afternoon glare on Dhaka roads while staying feather-light all day.',
    basePrice: 1290,
    compareAtPrice: 1550,
    isFeatured: true,
    specs: {
      Protection: 'UV400 Polarized Anti-Glare',
      Material: 'Hand-Finished Cellulose Acetate',
      'Lens Width': '52mm (Universal Asian Fit)',
      Hinges: '5-Barrel Stainless Steel',
      Includes: 'Hard Case & Microfiber Cloth',
    },
    media: [
      {
        id: 'gls-01a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
        alt: 'Acetate Square UV400 Frame front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'gls-01b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=900&q=80',
        alt: 'Acetate Square UV400 Frame side angle',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        id: 'gls-01-vid',
        type: 'YOUTUBE_VIDEO',
        source: 'YOUTUBE',
        url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        youtubeId: 'aqz-KE-bpKQ',
        alt: 'UV400 Eyewear Lookbook Video',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    variants: [
      {
        sku: 'SW-GLS-SQR-BLK',
        attributes: { Color: 'Matte Black', Size: 'Standard' },
        stock: 18,
        lowStockThreshold: 5,
      },
      {
        sku: 'SW-GLS-SQR-AMB',
        attributes: { Color: 'Amber Smoke', Size: 'Standard' },
        stock: 11,
        lowStockThreshold: 5,
      },
    ],
  },
  {
    title: 'Tortoiseshell Round UV400 Frame',
    slug: 'tortoiseshell-round-uv400-frame',
    category: 'glasses',
    description:
      'Refined vintage-inspired round silhouette in warm tortoiseshell acetate with keyhole bridge and scratch-resistant polarized lenses.',
    basePrice: 1750,
    compareAtPrice: 2100,
    isFeatured: true,
    specs: {
      Protection: 'UV400 Polarized',
      Material: 'Italian Tortoise Acetate',
      'Lens Width': '49mm',
      Weight: '24g Ultra-Light',
      Includes: 'Hard Case & Microfiber Cloth',
    },
    media: [
      {
        id: 'gls-02a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
        alt: 'Tortoiseshell Round UV400 Frame front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'gls-02b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=900&q=80',
        alt: 'Tortoiseshell Round UV400 Frame studio detail',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'SW-GLS-RND-TRT',
        attributes: { Color: 'Warm Tortoise', Size: 'Standard' },
        stock: 16,
        lowStockThreshold: 5,
      },
    ],
  },
  {
    title: 'Matte Graphite Wayfarer UV400',
    slug: 'matte-graphite-wayfarer-uv400',
    category: 'glasses',
    description:
      'Everyday angular wayfarer crafted from flexible matte TR90 polymer that resists bending and heat during daily bike commutes and outdoor travel.',
    basePrice: 1450,
    compareAtPrice: 1750,
    isFeatured: false,
    specs: {
      Protection: 'UV400 Polarized',
      Material: 'Flexible Matte TR90',
      'Lens Width': '53mm',
      Hinges: 'Reinforced Spring Hinges',
      Includes: 'Zippered Pouch & Cloth',
    },
    media: [
      {
        id: 'gls-03a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=900&q=80',
        alt: 'Matte Graphite Wayfarer UV400 front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'gls-03b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80',
        alt: 'Matte Graphite Wayfarer UV400 folded view',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'SW-GLS-WAY-GRP',
        attributes: { Color: 'Matte Graphite', Size: 'Standard' },
        stock: 20,
        lowStockThreshold: 5,
      },
    ],
  },
  {
    title: 'Titanium Wire Aviator UV400',
    slug: 'titanium-wire-aviator-uv400',
    category: 'glasses',
    description:
      'Sleek double-bridge titanium alloy aviator with soft silicone nose pads for pressure-free comfort under bright tropical sunlight.',
    basePrice: 1650,
    compareAtPrice: 1950,
    isFeatured: false,
    specs: {
      Protection: 'UV400 Gradient Polarized',
      Material: 'Lightweight Titanium Alloy',
      'Lens Width': '56mm',
      'Nose Pads': 'Adjustable Soft Silicone',
      Includes: 'Hard Case & Microfiber Cloth',
    },
    media: [
      {
        id: 'gls-04a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1589782182703-2aaa69037b5b?auto=format&fit=crop&w=900&q=80',
        alt: 'Titanium Wire Aviator UV400 front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'gls-04b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1563903530908-afdd155d057a?auto=format&fit=crop&w=900&q=80',
        alt: 'Titanium Wire Aviator UV400 lens reflection',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'SW-GLS-AVI-GUN',
        attributes: { Color: 'Gunmetal Grey', Size: 'Standard' },
        stock: 14,
        lowStockThreshold: 4,
      },
      {
        sku: 'SW-GLS-AVI-GLD',
        attributes: { Color: 'Brushed Gold', Size: 'Standard' },
        stock: 9,
        lowStockThreshold: 4,
      },
    ],
  },
  {
    title: 'Polarized Clubmaster Sun Frame',
    slug: 'polarized-clubmaster-sun-frame',
    category: 'glasses',
    description:
      'Classic browline frame combining matte black acetate uppers with brushed gold metal rims and crisp G15 green polarized lenses.',
    basePrice: 1590,
    compareAtPrice: 1890,
    isFeatured: false,
    specs: {
      Protection: 'UV400 G15 Polarized',
      Material: 'Acetate & Stainless Rim',
      'Lens Width': '51mm',
      Weight: '26g Balanced Fit',
      Includes: 'Hard Case & Microfiber Cloth',
    },
    media: [
      {
        id: 'gls-05a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=900&q=80',
        alt: 'Polarized Clubmaster Sun Frame front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'gls-05b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1614715838608-dd527c46231d?auto=format&fit=crop&w=900&q=80',
        alt: 'Polarized Clubmaster Sun Frame temple detail',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'SW-GLS-CLB-BLK',
        attributes: { Color: 'Black / Gold Rim', Size: 'Standard' },
        stock: 15,
        lowStockThreshold: 4,
      },
    ],
  },
];
