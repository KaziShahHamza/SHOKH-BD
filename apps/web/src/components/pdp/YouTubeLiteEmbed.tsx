// Lightweight YouTube facade component that defers iframe loading until clicked.
// Auto-detects YouTube Shorts URLs for vertical 9:16 framing on mobile and desktop.

'use client';

import { Play } from 'lucide-react';
import { useState } from 'react';

// --- Helpers ---

export function isYouTubeShortsUrl(url?: string): boolean {
  if (!url) {
    return false;
  }
  return /\/shorts\//i.test(url);
}

// --- Props ---

interface YouTubeLiteEmbedProps {
  youtubeId: string;
  title: string;
  sourceUrl?: string;
  fillContainer?: boolean;
}

// --- Component ---

export function YouTubeLiteEmbed({
  youtubeId,
  title,
  sourceUrl,
  fillContainer = false,
}: YouTubeLiteEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const isShort = isYouTubeShortsUrl(sourceUrl);

  const frameClass = fillContainer
    ? isShort
      ? 'h-full w-full sm:mx-auto sm:w-auto sm:aspect-[9/16]'
      : 'aspect-video w-full'
    : isShort
      ? 'aspect-[9/16] w-full'
      : 'aspect-video w-full';

  if (isPlaying) {
    return (
      <div
        className={`relative overflow-hidden rounded-xs bg-bg-inverse ${frameClass}`}
      >
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      aria-label={`Play video: ${title}`}
      className={`group relative flex items-center justify-center overflow-hidden rounded-xs bg-bg-inverse focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold ${frameClass}`}
    >
      <img
        src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
        alt={title}
        loading="lazy"
        className="h-full w-full object-cover opacity-85 transition-opacity duration-base group-hover:opacity-100"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
      <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-accent-gold text-text-primary shadow-dropdown transition-transform duration-base ease-luxe group-hover:scale-105 sm:h-16 sm:w-16">
        <Play className="ml-0.5 h-6 w-6 fill-current" />
      </span>
      <span className="pointer-events-none absolute bottom-3 left-3 rounded-xs bg-bg-inverse/85 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-text-inverse">
        {isShort ? 'SHORT' : 'VIDEO'}
      </span>
    </button>
  );
}
