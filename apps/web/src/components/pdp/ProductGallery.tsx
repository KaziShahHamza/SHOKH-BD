// Product detail gallery with thumbnails positioned BELOW the main image.
// Slides on variant color selection, frames Shorts cleanly, and avoids overlapping video controls.

'use client';

import type { ProductMedia } from '@shokh/shared';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, ZoomIn } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { ImageZoomModal } from './ImageZoomModal';
import { isYouTubeShortsUrl, YouTubeLiteEmbed } from './YouTubeLiteEmbed';

// --- Props ---

interface ProductGalleryProps {
  media: ProductMedia[];
  productTitle: string;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  activeVariantLabel?: string;
}

// --- Component ---

export function ProductGallery({
  media,
  productTitle,
  activeIndex,
  onSelectIndex,
  activeVariantLabel,
}: ProductGalleryProps) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const safeIndex =
    activeIndex >= 0 && activeIndex < media.length ? activeIndex : 0;
  const activeItem = media[safeIndex];
  const imageItems = media.filter((item) => item.type === 'IMAGE');

  const isActiveVideo =
    activeItem?.type === 'YOUTUBE_VIDEO' || activeItem?.type === 'VIDEO_URL';
  const isActiveShort =
    activeItem?.type === 'YOUTUBE_VIDEO' && isYouTubeShortsUrl(activeItem.url);

  const handlePrev = () => {
    if (media.length <= 1) {
      return;
    }
    onSelectIndex((safeIndex - 1 + media.length) % media.length);
  };

  const handleNext = () => {
    if (media.length <= 1) {
      return;
    }
    onSelectIndex((safeIndex + 1) % media.length);
  };

  const openModalForActive = () => {
    if (!activeItem || activeItem.type !== 'IMAGE') {
      return;
    }
    setIsZoomOpen(true);
  };

  const activeImageModalIndex = Math.max(
    0,
    imageItems.findIndex((img) => img.url === activeItem?.url),
  );

  const frameAspectClass = isActiveShort
    ? 'aspect-[9/15] sm:aspect-[4/4.2]'
    : 'aspect-[4/4.2]';

  return (
    <div>
      {/* Main Media Frame */}
      <div
        className={`relative w-full overflow-hidden rounded-xs border border-border-subtle bg-bg-surface ${frameAspectClass}`}
      >
        {!activeItem ? (
          <div className="flex h-full w-full items-center justify-center font-mono text-xs text-text-muted">
            NO MEDIA
          </div>
        ) : activeItem.type === 'YOUTUBE_VIDEO' && activeItem.youtubeId ? (
          <div className="flex h-full w-full items-center justify-center bg-bg-inverse">
            <YouTubeLiteEmbed
              key={activeItem.id || activeItem.youtubeId}
              youtubeId={activeItem.youtubeId}
              title={activeItem.alt || productTitle}
              sourceUrl={activeItem.url}
              fillContainer
            />
          </div>
        ) : activeItem.type === 'VIDEO_URL' ? (
          <video
            key={activeItem.id || activeItem.url}
            src={activeItem.url}
            controls
            playsInline
            className="h-full w-full bg-bg-inverse object-contain"
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.button
              key={activeItem.id || activeItem.url}
              type="button"
              onClick={openModalForActive}
              aria-label="Open product image zoom modal"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-full cursor-zoom-in focus-visible:outline-none"
            >
              <Image
                src={activeItem.url}
                alt={activeItem.alt || productTitle}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.button>
          </AnimatePresence>
        )}

        {/* Image-Only Overlays (Never Overlap Video Player Controls) */}
        {!isActiveVideo && activeItem?.type === 'IMAGE' && (
          <button
            type="button"
            onClick={openModalForActive}
            aria-label="Zoom product image"
            className="absolute right-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-xs border border-border-subtle bg-bg-card text-text-primary shadow-sm transition-colors hover:bg-bg-surface"
          >
            <ZoomIn className="h-4 w-4" strokeWidth={1.6} />
          </button>
        )}

        {!isActiveVideo && media.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous media"
              className="absolute left-3.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xs border border-border-subtle bg-bg-card/95 text-text-primary transition-colors hover:bg-bg-card"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next media"
              className="absolute right-3.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xs border border-border-subtle bg-bg-card/95 text-text-primary transition-colors hover:bg-bg-card"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {!isActiveVideo && (
          <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 flex items-center justify-between">
            {activeVariantLabel ? (
              <span className="rounded-xs border border-border-subtle bg-bg-card/95 px-2.5 py-1 text-[11px] font-medium text-text-primary">
                {activeVariantLabel}
              </span>
            ) : (
              <span />
            )}

            {media.length > 1 && (
              <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-bg-card/90 px-2.5 py-1.5">
                {media.map((item, idx) => (
                  <button
                    key={item.id || `${item.url}-${idx}`}
                    type="button"
                    aria-label={`View slide ${idx + 1}`}
                    onClick={() => onSelectIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === safeIndex
                        ? 'w-5 bg-accent-gold'
                        : 'w-1.5 bg-border-strong'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* External Media Controls Bar When Video Is Active */}
      {isActiveVideo && media.length > 1 && (
        <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xs border border-border-subtle bg-bg-card px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 rounded-xs bg-bg-inverse px-2 py-0.5 font-mono text-[10px] font-medium text-accent-gold">
              {isActiveShort ? 'SHORT' : 'VIDEO'}
            </span>
            {activeVariantLabel && (
              <span className="truncate text-[11px] text-text-secondary">
                {activeVariantLabel}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous media"
              className="flex h-8 w-8 items-center justify-center rounded-xs border border-border-subtle bg-bg-surface text-text-primary transition-colors hover:border-border-strong hover:bg-bg-primary"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-1 font-mono text-[11px] text-text-secondary">
              {safeIndex + 1}/{media.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next media"
              className="flex h-8 w-8 items-center justify-center rounded-xs border border-border-subtle bg-bg-surface text-text-primary transition-colors hover:border-border-strong hover:bg-bg-primary"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Thumbnails Below Main Image */}
      {media.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {media.map((item, idx) => {
            const isSelected = idx === safeIndex;
            const isVideo =
              item.type === 'YOUTUBE_VIDEO' || item.type === 'VIDEO_URL';

            return (
              <button
                key={item.id || `${item.url}-${idx}`}
                type="button"
                onClick={() => onSelectIndex(idx)}
                aria-label={`Select media ${idx + 1}`}
                className={`relative aspect-square overflow-hidden rounded-xs border bg-bg-surface transition-all ${
                  isSelected
                    ? 'border-accent-gold ring-1 ring-accent-gold'
                    : 'border-border-subtle hover:border-border-strong'
                }`}
              >
                {isVideo ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-bg-inverse text-text-inverse">
                    <Play className="h-5 w-5 fill-accent-gold text-accent-gold" />
                    <span className="text-[9px] font-medium tracking-wider">
                      VIDEO
                    </span>
                  </div>
                ) : (
                  <Image
                    src={item.url}
                    alt={item.alt || productTitle}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Image Lightbox & Zoom Modal */}
      <ImageZoomModal
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        images={imageItems}
        initialIndex={activeImageModalIndex}
        productTitle={productTitle}
      />
    </div>
  );
}
