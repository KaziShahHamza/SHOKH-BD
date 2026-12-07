// Additional 10 curated demo products across Watches, Glasses, T-Shirts, and Gifts.
// Spread into SEED_PRODUCTS in seed-data.ts for idempotent seeding.

import type { SeedProduct } from './seed-data';

export const SEED_CATALOG_C: SeedProduct[] = [
  {
    title: 'Brushed Silver Dress Watch 40mm',
    slug: 'brushed-silver-dress-watch-40mm',
    category: 'watches',
    description:
      'Ultra-thin 7mm brushed stainless steel case with sunray dial and Italian calfskin strap.',
    basePrice: 3600,
    compareAtPrice: 4200,
    isFeatured: true,
    specs: { 'Case Diameter': '40mm', Movement: 'Japanese Quartz' },
    media: [
      {
        id: 'med-c-01',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
        alt: 'Brushed Silver Dress Watch 40mm',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'WCH-SLV-40-BLK',
        attributes: { color: 'Silver / Black Strap', colorHex: '#C0C5CE', size: '40mm' },
        stock: 14,
        lowStockThreshold: 4,
      },
      {
        sku: 'WCH-SLV-40-TAN',
        attributes: { color: 'Silver / Tan Strap', colorHex: '#C8A96B', size: '40mm' },
        stock: 9,
        lowStockThreshold: 4,
      },
    ],
  },
  {
    title: 'Obsidian Diver Automatic 42mm',
    slug: 'obsidian-diver-automatic-42mm',
    category: 'watches',
    description:
      '100m water-resistant unidirectional bezel diver watch with luminous indices and sapphire crystal.',
    basePrice: 5400,
    compareAtPrice: 6200,
    isFeatured: false,
    specs: { 'Case Diameter': '42mm', 'Water Resistance': '100m' },
    media: [
      {
        id: 'med-c-02',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=900&q=80',
        alt: 'Obsidian Diver Automatic 42mm',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'WCH-DIV-42-OBS',
        attributes: { color: 'Obsidian Black', colorHex: '#1F1F1F', size: '42mm' },
        stock: 8,
        lowStockThreshold: 3,
      },
    ],
  },
  {
    title: 'Champagne Gold Minimalist 36mm',
    slug: 'champagne-gold-minimalist-36mm',
    category: 'watches',
    description:
      'Refined 36mm brushed gold-tone case with clean baton markers for everyday formal wear.',
    basePrice: 3200,
    isFeatured: false,
    specs: { 'Case Diameter': '36mm', Strap: 'Quick-Release Leather' },
    media: [
      {
        id: 'med-c-03',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80',
        alt: 'Champagne Gold Minimalist 36mm',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'WCH-GLD-36-CHM',
        attributes: { color: 'Champagne Gold', colorHex: '#C8A96B', size: '36mm' },
        stock: 11,
        lowStockThreshold: 3,
      },
    ],
  },
  {
    title: 'Tortoiseshell Round UV400 Frame',
    slug: 'tortoiseshell-round-uv400-frame',
    category: 'glasses',
    description:
      'Hand-finished Italian acetate round frame with polarized UV400 lenses and spring hinges.',
    basePrice: 1750,
    compareAtPrice: 2100,
    isFeatured: true,
    specs: { Protection: 'UV400 Polarized', Material: 'Italian Acetate' },
    media: [
      {
        id: 'med-c-04',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
        alt: 'Tortoiseshell Round UV400 Frame',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'GLS-TRT-RND-01',
        attributes: { color: 'Warm Tortoise', colorHex: '#7A4B2A', size: 'Standard' },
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
      'Classic angular silhouette in lightweight matte TR90 with anti-glare polarized lenses.',
    basePrice: 1450,
    isFeatured: false,
    specs: { Protection: 'UV400 Polarized', Frame: 'Lightweight TR90' },
    media: [
      {
        id: 'med-c-05',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
        alt: 'Matte Graphite Wayfarer UV400',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'GLS-GRP-WAY-01',
        attributes: { color: 'Matte Graphite', colorHex: '#3A3F45', size: 'Standard' },
        stock: 20,
        lowStockThreshold: 5,
      },
    ],
  },
  {
    title: 'Relaxed Drop-Shoulder Tee — Bone',
    slug: 'relaxed-drop-shoulder-tee-bone',
    category: 'tshirts',
    description:
      '240 GSM combed cotton jersey with structured collar rib and relaxed boxy drape.',
    basePrice: 950,
    compareAtPrice: 1150,
    isFeatured: true,
    specs: { Fabric: '240 GSM Combed Cotton', Fit: 'Relaxed Boxy' },
    media: [
      {
        id: 'med-c-06',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
        alt: 'Relaxed Drop-Shoulder Tee — Bone',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'TEE-BONE-M',
        attributes: { color: 'Warm Bone', colorHex: '#EDEAE4', size: 'M' },
        stock: 18,
        lowStockThreshold: 5,
      },
      {
        sku: 'TEE-BONE-L',
        attributes: { color: 'Warm Bone', colorHex: '#EDEAE4', size: 'L' },
        stock: 15,
        lowStockThreshold: 5,
      },
    ],
  },
  {
    title: 'Essential Charcoal Pima Tee',
    slug: 'essential-charcoal-pima-tee',
    category: 'tshirts',
    description:
      'Breathable long-staple Pima cotton tailored for humid Dhaka summers.',
    basePrice: 890,
    isFeatured: false,
    specs: { Fabric: '100% Pima Cotton', Fit: 'Tailored Regular' },
    media: [
      {
        id: 'med-c-07',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
        alt: 'Essential Charcoal Pima Tee',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'TEE-CHR-M',
        attributes: { color: 'Charcoal', colorHex: '#2B2B2B', size: 'M' },
        stock: 22,
        lowStockThreshold: 5,
      },
      {
        sku: 'TEE-CHR-XL',
        attributes: { color: 'Charcoal', colorHex: '#2B2B2B', size: 'XL' },
        stock: 12,
        lowStockThreshold: 5,
      },
    ],
  },
  {
    title: 'Olive Heavyweight Pocket Tee',
    slug: 'olive-heavyweight-pocket-tee',
    category: 'tshirts',
    description:
      'Garment-dyed 230 GSM cotton tee with tonal chest pocket and enzyme-washed softness.',
    basePrice: 990,
    isFeatured: false,
    specs: { Fabric: '230 GSM Garment-Dyed', Fit: 'Regular' },
    media: [
      {
        id: 'med-c-08',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
        alt: 'Olive Heavyweight Pocket Tee',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'TEE-OLV-L',
        attributes: { color: 'Muted Olive', colorHex: '#5A6351', size: 'L' },
        stock: 14,
        lowStockThreshold: 4,
      },
    ],
  },
  {
    title: 'Executive Leather Desk & Wallet Set',
    slug: 'executive-leather-desk-wallet-set',
    category: 'gift',
    description:
      'Full-grain bifold cardholder, brass-accented pen, and leather valet tray in a gift box.',
    basePrice: 2450,
    compareAtPrice: 2900,
    isFeatured: true,
    specs: { Contents: 'Cardholder, Pen, Valet Tray', Packaging: 'Gift Box' },
    media: [
      {
        id: 'med-c-09',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
        alt: 'Executive Leather Desk & Wallet Set',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'GFT-EXC-BRN',
        attributes: { color: 'Espresso Brown', colorHex: '#4A3525', size: 'Gift Box' },
        stock: 10,
        lowStockThreshold: 3,
      },
    ],
  },
  {
    title: 'Minimalist Ceramic Pour-Over Gift Box',
    slug: 'minimalist-ceramic-pour-over-gift-box',
    category: 'gift',
    description:
      'Matte porcelain dripper, matching server mug, and brass measuring scoop.',
    basePrice: 1850,
    isFeatured: false,
    specs: { Material: 'Matte Porcelain', Packaging: 'Gift Box' },
    media: [
      {
        id: 'med-c-10',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
        alt: 'Minimalist Ceramic Pour-Over Gift Box',
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    variants: [
      {
        sku: 'GFT-COF-WHT',
        attributes: { color: 'Porcelain White', colorHex: '#F2F3F5', size: 'Gift Box' },
        stock: 12,
        lowStockThreshold: 4,
      },
    ],
  },
];
