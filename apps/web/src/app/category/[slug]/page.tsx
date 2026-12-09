// Dynamic category catalog page (/category/[slug]) for Watches, Glasses, T-Shirts, Gifts.
// Validates slug against PRODUCT_CATEGORIES, generates SEO metadata, and renders CatalogView.

import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  type ProductCategory,
} from '@shokh/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CatalogView } from '@/components/catalog/CatalogView';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

// --- Types ---

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

// --- Dynamic SEO Metadata ---

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;

  if (!PRODUCT_CATEGORIES.includes(slug as ProductCategory)) {
    return { title: 'Category Not Found' };
  }

  const label = CATEGORY_LABELS[slug as ProductCategory];
  const description = `Shop minimalist ${label.toLowerCase()} in Bangladesh at ${SITE_NAME}. Nationwide Cash on Delivery.`;
  const canonicalUrl = `${SITE_URL}/category/${slug}`;

  return {
    title: label,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: `${label} | ${SITE_NAME}`,
      description,
    },
  };
}

// --- Page ---

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  if (!PRODUCT_CATEGORIES.includes(slug as ProductCategory)) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container px-4 py-12 text-xs text-text-muted sm:px-6 lg:px-8">
          Loading category...
        </div>
      }
    >
      <CatalogView initialCategory={slug as ProductCategory} />
    </Suspense>
  );
}
