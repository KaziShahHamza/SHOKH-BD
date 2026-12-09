// Dedicated Product Videos section displayed above Specifications on the PDP.
// Renders vertical 9:16 YouTube Shorts and 16:9 videos cleanly on mobile and desktop.

'use client';

import type { ProductMedia } from '@shokh/shared';
import { isYouTubeShortsUrl, YouTubeLiteEmbed } from './YouTubeLiteEmbed';

// --- Props ---

interface ProductVideosSectionProps {
  media: ProductMedia[];
  productTitle: string;
}

// --- Component ---

export function ProductVideosSection({
  media,
  productTitle,
}: ProductVideosSectionProps) {
  const videoMedia = media.filter(
    (item) => item.type === 'YOUTUBE_VIDEO' || item.type === 'VIDEO_URL',
  );

  if (videoMedia.length === 0) {
    return null;
  }

  const allShorts = videoMedia.every(
    (item) =>
      item.type === 'YOUTUBE_VIDEO' && isYouTubeShortsUrl(item.url),
  );

  const gridClass = allShorts
    ? videoMedia.length === 1
      ? 'mx-auto grid max-w-[340px] grid-cols-1 gap-5'
      : videoMedia.length === 2
        ? 'mx-auto grid max-w-[700px] grid-cols-1 gap-5 sm:grid-cols-2'
        : 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'
    : videoMedia.length === 1
      ? 'mx-auto grid max-w-3xl grid-cols-1 gap-6'
      : 'grid grid-cols-1 gap-6 lg:grid-cols-2';

  return (
    <section
      aria-label="Product videos"
      className="mt-12 overflow-hidden rounded-xs border border-border-subtle bg-bg-card"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-surface px-4 py-3.5 sm:px-6">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[1.2px] text-accent-gold">
            PRODUCT VIDEOS
          </p>
          <h2 className="mt-0.5 text-base font-semibold text-text-primary">
            Watch in Action
          </h2>
        </div>
        <span className="rounded-xs border border-border-subtle bg-bg-card px-2.5 py-1 font-mono text-[11px] font-medium text-text-secondary">
          {videoMedia.length}{' '}
          {videoMedia.length === 1 ? 'Video' : 'Videos'}
        </span>
      </div>

      {/* Video Cards */}
      <div className="p-4 sm:p-6 lg:p-8">
        <div className={gridClass}>
          {videoMedia.map((item, idx) => {
            const label =
              item.alt?.trim() || `${productTitle} Video ${idx + 1}`;
            const isShort =
              item.type === 'YOUTUBE_VIDEO' && isYouTubeShortsUrl(item.url);

            return (
              <div
                key={item.id || `${item.url}-${idx}`}
                className={
                  !allShorts && isShort
                    ? 'mx-auto w-full max-w-[340px]'
                    : 'w-full'
                }
              >
                {item.type === 'YOUTUBE_VIDEO' && item.youtubeId ? (
                  <YouTubeLiteEmbed
                    youtubeId={item.youtubeId}
                    title={label}
                    sourceUrl={item.url}
                  />
                ) : (
                  <video
                    src={item.url}
                    controls
                    playsInline
                    preload="metadata"
                    className="aspect-video w-full rounded-xs bg-bg-inverse object-contain"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
