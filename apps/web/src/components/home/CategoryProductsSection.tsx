// Reusable 4-column category product section for the SEVEN WEAR home page.
// Fetches latest active products for a given category from GET /products.

'use client';

import type { Product, ProductCategory } from '@shokh/shared';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  LuxeReveal,
  LuxeStagger,
  LuxeStaggerItem,
} from '@/components/motion/LuxeMotion';
import { ProductCard } from '@/components/product/ProductCard';
import { api } from '@/lib/api';

// --- Types ---

interface ProductListResponse {
  items: Product[];
  total: number;
}

interface CategoryProductsSectionProps {
  category: ProductCategory;
  title: string;
  initialProducts?: Product[];
}

// --- Component ---

export function CategoryProductsSection({
  category,
  title,
  initialProducts,
}: CategoryProductsSectionProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts ?? []);
  const [isLoading, setIsLoading] = useState(initialProducts === undefined);

  useEffect(() => {
    if (initialProducts !== undefined) {
      return;
    }
    let active = true;

    api
      .get<ProductListResponse>(
        `/products?category=${encodeURIComponent(category)}&sort=newest&limit=4`,
      )
      .then((data) => {
        if (active) {
          setProducts(data.items ?? []);
        }
      })
      .catch(() => {
        if (active) {
          setProducts([]);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [category, initialProducts]);

  if (!isLoading && products.length === 0) {
    return null;
  }

  return (
    <LuxeReveal>
      <section className="mx-auto max-w-container px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
        <div className="mb-7 flex items-baseline justify-between">
          <h2 className="text-xl font-medium tracking-[-0.4px] text-text-primary sm:text-2xl">
            {title}
          </h2>
          <Link
            href={`/category/${category}`}
            className="text-xs text-text-secondary underline transition-colors hover:text-text-primary sm:text-[13px]"
          >
            View All →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-[4/5] w-full animate-pulse rounded-xs bg-bg-surface" />
                <div className="h-3 w-16 animate-pulse rounded-xs bg-bg-surface" />
                <div className="h-4 w-3/4 animate-pulse rounded-xs bg-bg-surface" />
                <div className="h-4 w-20 animate-pulse rounded-xs bg-bg-surface" />
              </div>
            ))}
          </div>
        ) : (
          <LuxeStagger className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {products.map((product) => (
              <LuxeStaggerItem key={product.id}>
                <ProductCard product={product} />
              </LuxeStaggerItem>
            ))}
          </LuxeStagger>
        )}
      </section>
    </LuxeReveal>
  );
}
