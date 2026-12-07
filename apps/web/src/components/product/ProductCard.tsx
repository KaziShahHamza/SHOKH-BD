// Minimal Luxe product card for Home, Shop, and Category grids.
// Displays 4:5 image frame, status/discount/video badges, category, title, and BDT price.

'use client';

import { CATEGORY_LABELS, type Product } from '@shokh/shared';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { formatBdt } from '@/lib/format';

// --- Props ---

interface ProductCardProps {
  product: Product;
}

// --- Component ---

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage =
    product.media.find((item) => item.isPrimary && item.type === 'IMAGE') ??
    product.media.find((item) => item.type === 'IMAGE');

  const hasVideo = product.media.some(
    (item) => item.type === 'YOUTUBE_VIDEO' || item.type === 'VIDEO_URL',
  );

  const hasDiscount =
    typeof product.compareAtPrice === 'number' &&
    product.compareAtPrice > product.basePrice;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.basePrice) /
          product.compareAtPrice!) *
          100,
      )
    : 0;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={`/product/${product.slug}`} className="group block">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-border-subtle bg-bg-surface transition-shadow duration-base group-hover:shadow-sm">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.alt || product.title}
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-base ease-luxe group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono text-[11px] text-text-muted">
              SEVEN WEAR
            </div>
          )}

          {/* Top-Left Status / Discount Badge */}
          {product.totalStock <= 0 ? (
            <span className="absolute left-2.5 top-2.5 rounded-xs border border-border-subtle bg-bg-card px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              OUT OF STOCK
            </span>
          ) : hasDiscount && discountPercent > 0 ? (
            <span className="absolute left-2.5 top-2.5 rounded-xs bg-accent-gold px-2 py-1 text-[10px] font-semibold text-text-primary">
              -{discountPercent}%
            </span>
          ) : product.totalStock <= 5 ? (
            <span className="absolute left-2.5 top-2.5 rounded-xs bg-semantic-warningBg px-2 py-1 text-[10px] font-semibold text-semantic-warning">
              {product.totalStock} LEFT
            </span>
          ) : product.isFeatured ? (
            <span className="absolute left-2.5 top-2.5 rounded-xs bg-accent-gold px-2 py-1 text-[10px] font-semibold text-text-primary">
              NEW
            </span>
          ) : null}

          {/* Top-Right Video Badge */}
          {hasVideo && (
            <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-xs border border-border-subtle bg-bg-card px-2 py-1 text-[10px] font-medium text-text-primary">
              <Play className="h-2.5 w-2.5 fill-current" />
              <span>VIDEO</span>
            </span>
          )}
        </div>

        {/* Product Meta */}
        <div className="mt-3 space-y-1">
          <p className="text-[10px] font-medium uppercase tracking-[1px] text-text-muted sm:text-[11px]">
            {CATEGORY_LABELS[product.category] ?? product.category}
          </p>
          <h3 className="line-clamp-1 text-[13px] font-medium text-text-primary group-hover:underline sm:text-[15px]">
            {product.title}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold text-text-primary sm:text-sm">
              {formatBdt(product.basePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-text-muted line-through">
                {formatBdt(product.compareAtPrice!)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
