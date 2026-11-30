// Dynamic category catalog page (/category/[slug]) for Watches, Glasses, T-Shirts, Gifts.
// Validates slug against PRODUCT_CATEGORIES and delegates filtering to CatalogView.

import { PRODUCT_CATEGORIES, type ProductCategory } from '@shokh/shared';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CatalogView } from '@/components/catalog/CatalogView';

// --- Page ---

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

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
