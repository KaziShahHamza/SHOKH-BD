// 4-category showcase row with curated Unsplash photography and staggered reveal.
// Matches Figma 01-landing-desktop.svg Shop by Category section.

'use client';

import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@shokh/shared';
import Image from 'next/image';
import Link from 'next/link';
import {
  LuxeReveal,
  LuxeStagger,
  LuxeStaggerItem,
} from '@/components/motion/LuxeMotion';

// --- Category Visual Metadata (Curated Unsplash Imagery) ---

const CATEGORY_META: Record<
  (typeof PRODUCT_CATEGORIES)[number],
  { tagline: string; imageUrl: string }
> = {
  watches: {
    tagline: 'Minimalist Steel & Leather',
    imageUrl:
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
  },
  glasses: {
    tagline: 'UV400 Acetate Frames',
    imageUrl:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
  },
  tshirts: {
    tagline: '220 GSM Combed Cotton',
    imageUrl:
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=900&q=80',
  },
  gift: {
    tagline: 'Moneybags, Perfumes & More',
    imageUrl:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
  },
};

// --- Component ---

export function CategoryShowcase() {
  return (
    <LuxeReveal>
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

        <LuxeStagger className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {PRODUCT_CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            return (
              <LuxeStaggerItem key={category}>
                <Link
                  href={`/category/${category}`}
                  className="group relative block aspect-square overflow-hidden rounded-md border border-border-subtle bg-bg-surface transition-all duration-fast hover:border-border-strong hover:shadow-sm"
                >
                  <Image
                    src={meta.imageUrl}
                    alt={CATEGORY_LABELS[category]}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-slow ease-luxe group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bg-inverse/45 via-transparent to-transparent" />

                  <div className="absolute bottom-3 left-3 right-3 rounded-md border border-border-subtle bg-bg-card/95 px-3.5 py-2.5 backdrop-blur-sm sm:right-auto sm:min-w-[168px]">
                    <p className="text-sm font-medium text-text-primary sm:text-[15px]">
                      {CATEGORY_LABELS[category]}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-text-secondary">
                      {meta.tagline}
                    </p>
                  </div>
                </Link>
              </LuxeStaggerItem>
            );
          })}
        </LuxeStagger>
      </section>
    </LuxeReveal>
  );
}
