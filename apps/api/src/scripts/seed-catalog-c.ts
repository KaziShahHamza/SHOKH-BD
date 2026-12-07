// Additional 10 curated demo products across Watches, Glasses, T-Shirts, and BD Gifts.
// Every product has 2 unique product-only images (no human models, no duplicates).

import type { SeedProduct } from './seed-data';

export const SEED_CATALOG_C: SeedProduct[] = [
  // --- Watches (3) ---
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
        id: 'med-c-01a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
        alt: 'Brushed Silver Dress Watch 40mm front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-01b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=900&q=80',
        alt: 'Brushed Silver Dress Watch 40mm detail',
        isPrimary: false,
        sortOrder: 1,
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
        id: 'med-c-02a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=900&q=80',
        alt: 'Obsidian Diver Automatic 42mm front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-02b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=900&q=80',
        alt: 'Obsidian Diver Automatic 42mm side dial',
        isPrimary: false,
        sortOrder: 1,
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
        id: 'med-c-03a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80',
        alt: 'Champagne Gold Minimalist 36mm front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-03b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80',
        alt: 'Champagne Gold Minimalist 36mm flat lay',
        isPrimary: false,
        sortOrder: 1,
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

  // --- Glasses (2) ---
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
        id: 'med-c-04a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
        alt: 'Tortoiseshell Round UV400 Frame front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-04b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=900&q=80',
        alt: 'Tortoiseshell Round UV400 Frame angle view',
        isPrimary: false,
        sortOrder: 1,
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
        id: 'med-c-05a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=900&q=80',
        alt: 'Matte Graphite Wayfarer UV400 front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-05b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80',
        alt: 'Matte Graphite Wayfarer UV400 flat lay',
        isPrimary: false,
        sortOrder: 1,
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

  // --- T-Shirts (2, flat-lay product-only) ---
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
        id: 'med-c-06a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=900&q=80',
        alt: 'Relaxed Drop-Shoulder Tee — Bone flat lay',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-06b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80',
        alt: 'Relaxed Drop-Shoulder Tee — Bone folded stack',
        isPrimary: false,
        sortOrder: 1,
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
        id: 'med-c-07a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
        alt: 'Olive Heavyweight Pocket Tee hanger view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-07b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80',
        alt: 'Olive Heavyweight Pocket Tee fabric detail',
        isPrimary: false,
        sortOrder: 1,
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

  // --- BD-Context Gifts (3: Moneybag, Perfume, Silk Tie & Bracelet) ---
  {
    title: 'Full-Grain Leather Moneybag',
    slug: 'full-grain-leather-moneybag',
    category: 'gift',
    description:
      'Hand-stitched full-grain leather bifold moneybag with RFID lining and 8 card slots in a presentation box.',
    basePrice: 1450,
    compareAtPrice: 1750,
    isFeatured: true,
    specs: { Material: 'Full-Grain Leather', Slots: '8 Card + 2 Cash' },
    media: [
      {
        id: 'med-c-08a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
        alt: 'Full-Grain Leather Moneybag front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-08b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
        alt: 'Full-Grain Leather Moneybag detail',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'GFT-WLT-BRN',
        attributes: { color: 'Espresso Brown', colorHex: '#4A3525', size: 'Standard' },
        stock: 16,
        lowStockThreshold: 4,
      },
      {
        sku: 'GFT-WLT-BLK',
        attributes: { color: 'Matte Black', colorHex: '#1F1F1F', size: 'Standard' },
        stock: 12,
        lowStockThreshold: 4,
      },
    ],
  },
  {
    title: 'Oud & Amber Eau de Parfum 50ml',
    slug: 'oud-amber-eau-de-parfum-50ml',
    category: 'gift',
    description:
      'Long-lasting woody oud, warm amber, and bergamot fragrance crafted for evening and festive wear in Bangladesh.',
    basePrice: 2250,
    compareAtPrice: 2650,
    isFeatured: true,
    specs: { Volume: '50ml EDP', Notes: 'Oud, Amber, Bergamot' },
    media: [
      {
        id: 'med-c-09a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
        alt: 'Oud & Amber Eau de Parfum 50ml bottle',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-09b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
        alt: 'Oud & Amber Eau de Parfum 50ml studio shot',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'GFT-PRF-50ML',
        attributes: { color: 'Amber Glass', colorHex: '#C8A96B', size: '50ml' },
        stock: 15,
        lowStockThreshold: 4,
      },
    ],
  },
  {
    title: 'Executive Silk Necktie & Bracelet Set',
    slug: 'executive-silk-necktie-bracelet-set',
    category: 'gift',
    description:
      'Woven midnight silk necktie paired with a minimalist braided leather & brushed steel wrist bracelet.',
    basePrice: 1650,
    isFeatured: false,
    specs: { Tie: '100% Woven Silk', Bracelet: 'Braided Leather & 316L Steel' },
    media: [
      {
        id: 'med-c-10a',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1589756823695-278bc923f962?auto=format&fit=crop&w=900&q=80',
        alt: 'Executive Silk Necktie & Bracelet Set',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: 'med-c-10b',
        type: 'IMAGE',
        source: 'EXTERNAL_URL',
        url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80',
        alt: 'Braided Leather & Steel Bracelet detail',
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    variants: [
      {
        sku: 'GFT-TIE-BRC-01',
        attributes: { color: 'Midnight Navy', colorHex: '#1B263B', size: 'Gift Box' },
        stock: 12,
        lowStockThreshold: 4,
      },
    ],
  },
];
