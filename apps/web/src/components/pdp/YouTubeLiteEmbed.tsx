// Lightweight YouTube facade component that defers iframe loading until clicked.
// Uses youtube-nocookie.com for privacy-friendly playback on product pages.

'use client';

import { Play } from 'lucide-react';
import { useState } from 'react';

// --- Props ---

interface YouTubeLiteEmbedProps {
  youtubeId: string;
  title: string;
}

// --- Component ---

export function YouTubeLiteEmbed({ youtubeId, title }: YouTubeLiteEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (isPlaying) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-xs bg-bg-inverse">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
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
      className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xs bg-bg-inverse"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
        alt={title}
        className="h-full w-full object-cover opacity-80 transition-opacity duration-base group-hover:opacity-95"
      />
      <span className="absolute flex h-16 w-16 items-center justify-center rounded-full bg-accent-gold text-text-primary shadow-dropdown transition-transform duration-base ease-luxe group-hover:scale-105">
        <Play className="ml-0.5 h-6 w-6 fill-current" />
      </span>
    </button>
  );
}
