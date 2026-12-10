// New Arrivals 4-column product grid on the SHOKH home page.
// Fetches latest active products from GET /products with skeleton loading states.

'use client';

import type { Product } from '@shokh/shared';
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

interface NewArrivalsSectionProps {
  initialProducts?: Product[];
}

// --- Component ---

export function NewArrivalsSection({
  initialProducts,
}: NewArrivalsSectionProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts ?? []);
  const [isLoading, setIsLoading] = useState(initialProducts === undefined);

  useEffect(() => {
    if (initialProducts !== undefined) {
      return;
    }
    let active = true;

    api
      .get<ProductListResponse>('/products?sort=newest&limit=4')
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
  }, [initialProducts]);

  return (
    <LuxeReveal>
      <section className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-7 flex items-baseline justify-between">
          <h2 className="text-xl font-medium tracking-[-0.4px] text-text-primary sm:text-2xl">
            New Arrivals
          </h2>
          <Link
            href="/shop"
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
        ) : products.length === 0 ? (
          <div className="rounded-xs border border-border-subtle bg-bg-card px-6 py-12 text-center">
            <p className="text-sm font-medium text-text-primary">
              New collection items are being curated.
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Browse the full catalog or check back shortly.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
            >
              Open Shop Catalog
            </Link>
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
