// Dynamic Next.js App Router sitemap.xml generator for SEVEN WEAR.
// Includes static storefront pages, all 4 categories, and all active products.

import { PRODUCT_CATEGORIES } from '@shokh/shared';
import type { MetadataRoute } from 'next';
import { fetchActiveProductsServer, SITE_URL } from '@/lib/seo';

// --- Sitemap Generator ---

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/track-order`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    ...PRODUCT_CATEGORIES.map((category) => ({
      url: `${SITE_URL}/category/${category}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.85,
    })),
  ];

  const products = await fetchActiveProductsServer();
  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/product/${product.slug}`,
    lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticEntries, ...productEntries];
}
