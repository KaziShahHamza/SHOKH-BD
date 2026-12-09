// Central SEO constants, server-side catalog fetchers, and JSON-LD builders.
// Used by RootLayout, sitemap.ts, robots.ts, and dynamic PDP/Category metadata.

import type { Product, ProductWithVariants } from '@shokh/shared';

// --- Site Constants ---

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sevenwear.live'
).replace(/\/$/, '');

export const SITE_NAME = 'SEVEN WEAR';

export const SITE_DESCRIPTION =
  'Minimalist luxury watches, glasses, t-shirts, and curated gifts crafted for Bangladesh. Nationwide Cash on Delivery.';

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

// --- Server-Side Catalog Fetchers ---

export async function fetchProductBySlugServer(
  slug: string,
): Promise<ProductWithVariants | null> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/products/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!res.ok) {
      return null;
    }
    const data = (await res.json()) as { product?: ProductWithVariants };
    return data.product ?? null;
  } catch {
    return null;
  }
}

export async function fetchActiveProductsServer(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/products?limit=200`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      return [];
    }
    const data = (await res.json()) as { items?: Product[] };
    return data.items ?? [];
  } catch {
    return [];
  }
}

// --- JSON-LD Structured Data ---

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/brand-logo.png`,
    areaServed: 'BD',
  };
}

export function buildProductJsonLd(
  product: ProductWithVariants,
): Record<string, unknown> {
  const images = product.media
    .filter((m) => m.type === 'IMAGE')
    .map((m) => m.url);
  const inStock = product.variants.some((v) => v.stock > 0);
  const sku = product.variants[0]?.sku ?? product.slug;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description.slice(0, 300),
    sku,
    image: images.length > 0 ? images : [`${SITE_URL}/brand-logo.png`],
    brand: {
      '@type': 'Brand',
      name: SITE_NAME,
    },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'BDT',
      price: product.basePrice,
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };
}
