// Individual media preview card inside Admin MediaManager.
// Supports Primary selection, up/down reordering, and removal.

import type { ProductMedia } from '@shokh/shared';
import { ArrowDown, ArrowUp, Play, Star, Trash2 } from 'lucide-react';
import Image from 'next/image';

// --- Props ---

interface MediaGridItemProps {
  item: ProductMedia;
  index: number;
  totalCount: number;
  onSetPrimary: (id: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (id: string) => void;
}

// --- Component ---

export function MediaGridItem({
  item,
  index,
  totalCount,
  onSetPrimary,
  onMove,
  onRemove,
}: MediaGridItemProps) {
  return (
    <div
      className={`rounded-xs border bg-bg-primary p-2 ${
        item.isPrimary ? 'border-accent-gold' : 'border-border-subtle'
      }`}
    >
      <div className="relative aspect-square overflow-hidden rounded-xs bg-bg-surface">
        {item.type === 'YOUTUBE_VIDEO' && item.youtubeId ? (
          <div className="relative h-full w-full bg-bg-inverse">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`}
              alt="YouTube preview"
              className="h-full w-full object-cover opacity-80"
            />
            <Play className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 fill-accent-gold text-accent-gold" />
          </div>
        ) : item.type === 'VIDEO_URL' ? (
          <video src={item.url} className="h-full w-full object-cover" />
        ) : (
          <Image
            src={item.url}
            alt={item.alt || 'Product media'}
            fill
            sizes="180px"
            className="object-cover"
          />
        )}
      </div>

      <div className="mt-2 flex items-center justify-between gap-1">
        {item.type === 'IMAGE' ? (
          <button
            type="button"
            onClick={() => onSetPrimary(item.id)}
            className={`inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 text-[10px] font-medium ${
              item.isPrimary
                ? 'bg-accent-gold text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Star className="h-2.5 w-2.5" />
            <span>{item.isPrimary ? 'Primary' : 'Set Main'}</span>
          </button>
        ) : (
          <span className="font-mono text-[10px] text-text-muted">VIDEO</span>
        )}

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, -1)}
            aria-label="Move media up"
            className="p-1 text-text-secondary hover:text-text-primary disabled:opacity-30"
          >
            <ArrowUp className="h-3 w-3" />
          </button>
          <button
            type="button"
            disabled={index === totalCount - 1}
            onClick={() => onMove(index, 1)}
            aria-label="Move media down"
            className="p-1 text-text-secondary hover:text-text-primary disabled:opacity-30"
          >
            <ArrowDown className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label="Remove media"
            className="p-1 text-text-muted hover:text-semantic-danger"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
