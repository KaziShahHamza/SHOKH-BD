// 4-category showcase row linking to /category/[slug] collections.
// Matches Figma 01-landing-desktop.svg Shop by Category section.

import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@shokh/shared';
import { Gift, Glasses, Shirt, Watch } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

// --- Category Visual Metadata ---

const CATEGORY_META: Record<
  (typeof PRODUCT_CATEGORIES)[number],
  { tagline: string; icon: ReactNode }
> = {
  watches: {
    tagline: 'Minimalist Steel & Leather',
    icon: (
      <Watch className="h-10 w-10 text-text-secondary" strokeWidth={1.25} />
    ),
  },
  glasses: {
    tagline: 'UV400 Acetate Frames',
    icon: (
      <Glasses className="h-10 w-10 text-text-secondary" strokeWidth={1.25} />
    ),
  },
  tshirts: {
    tagline: '220 GSM Combed Cotton',
    icon: (
      <Shirt className="h-10 w-10 text-text-secondary" strokeWidth={1.25} />
    ),
  },
  gift: {
    tagline: 'Curated Monochrome Sets',
    icon: <Gift className="h-10 w-10 text-text-secondary" strokeWidth={1.25} />,
  },
};

// --- Component ---

export function CategoryShowcase() {
  return (
    <section className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-7 flex items-baseline justify-between">
        <h2 className="text-xl font-medium tracking-[-0.4px] text-text-primary sm:text-2xl">
          Shop by Category
        </h2>
        <Link
          href="/shop"
          className="text-xs text-text-secondary underline transition-colors hover:text-text-primary sm:text-[13px]"
        >
          All 4 Collections →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {PRODUCT_CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          return (
            <Link
              key={category}
              href={`/category/${category}`}
              className="group relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-xs border border-border-subtle bg-bg-surface p-6 transition-colors duration-fast hover:border-border-strong"
            >
              <div className="mb-10 flex h-20 w-20 items-center justify-center rounded-full border border-border-subtle bg-bg-card transition-transform duration-base ease-luxe group-hover:scale-105">
                {meta.icon}
              </div>

              <div className="absolute bottom-3 left-3 right-3 rounded-xs border border-border-subtle bg-bg-card px-3.5 py-2.5 sm:right-auto sm:min-w-[168px]">
                <p className="text-sm font-medium text-text-primary sm:text-[15px]">
                  {CATEGORY_LABELS[category]}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-text-secondary">
                  {meta.tagline}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
