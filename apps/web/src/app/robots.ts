// Next.js App Router robots.txt generator for SEVEN WEAR.
// Allows storefront indexing while excluding admin, account, and checkout routes.

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// --- Robots Config ---

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin/',
        '/account/',
        '/cart',
        '/checkout',
        '/login',
        '/signup',
        '/forgot-password',
        '/reset-password',
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
