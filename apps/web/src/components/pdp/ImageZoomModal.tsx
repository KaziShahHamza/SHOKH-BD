// Fullscreen product image lightbox & zoom modal matching Figma 03c-product-image-modal.svg.
// Supports Zoom In/Out (100%-250%), Reset, drag-to-pan, Prev/Next arrows, and keyboard shortcuts.

'use client';

import type { ProductMedia } from '@shokh/shared';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState, type PointerEvent } from 'react';

// --- Props ---

interface ImageZoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: ProductMedia[];
  initialIndex: number;
  productTitle: string;
}

const MIN_ZOOM = 100;
const MAX_ZOOM = 250;
const ZOOM_STEP = 50;

// --- Component ---

export function ImageZoomModal({
  isOpen,
  onClose,
  images,
  initialIndex,
  productTitle,
}: ImageZoomModalProps) {
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(150);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(
    null,
  );

  useEffect(() => {
    if (isOpen) {
      setIndex(initialIndex);
      setZoom(150);
      setPan({ x: 0, y: 0 });
    }
  }, [isOpen, initialIndex]);

  const handlePrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + images.length) % images.length);
    setPan({ x: 0, y: 0 });
  }, [images.length]);

  const handleNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % images.length);
    setPan({ x: 0, y: 0 });
  }, [images.length]);

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, prev - ZOOM_STEP);
      if (next === MIN_ZOOM) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    setZoom(MIN_ZOOM);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        handleNext();
      } else if (event.key === '+' || event.key === '=') {
        handleZoomIn();
      } else if (event.key === '-') {
        handleZoomOut();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, handlePrev, handleNext, handleZoomIn, handleZoomOut]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (zoom <= MIN_ZOOM) {
      return;
    }
    setDragStart({ x: event.clientX - pan.x, y: event.clientY - pan.y });
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStart) {
      return;
    }
    setPan({
      x: event.clientX - dragStart.x,
      y: event.clientY - dragStart.y,
    });
  };

  const handlePointerUp = () => {
    setDragStart(null);
  };

  const activeImage = images[index];

  return (
    <AnimatePresence>
      {isOpen && activeImage && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Product image zoom modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex flex-col bg-bg-inverse/95 text-text-inverse"
        >
          {/* Top Toolbar */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <p className="truncate text-sm font-medium text-text-inverse">
                {productTitle}
              </p>
              <span className="shrink-0 rounded-xs border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-accent-gold">
                {index + 1} / {images.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1.5 sm:flex">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label="Zoom out"
                  className="flex h-9 w-9 items-center justify-center rounded-xs border border-white/15 bg-white/5 text-text-inverse hover:bg-white/10 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="flex h-9 min-w-[60px] items-center justify-center rounded-xs border border-accent-gold bg-white/5 px-2 font-mono text-xs font-semibold text-accent-gold">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label="Zoom in"
                  className="flex h-9 w-9 items-center justify-center rounded-xs border border-white/15 bg-white/5 text-text-inverse hover:bg-white/10 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-9 rounded-xs border border-white/15 bg-white/5 px-3 text-xs text-border-strong hover:bg-white/10"
                >
                  Reset
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close zoom modal"
                className="flex h-9 w-10 items-center justify-center rounded-xs bg-bg-card text-text-primary hover:bg-bg-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Main Stage */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-10">
            {images.length > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous image"
                className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-xs bg-bg-card text-text-primary shadow-dropdown hover:bg-bg-surface sm:left-8"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className={`relative h-full max-h-[70vh] w-full max-w-4xl overflow-hidden rounded-xs bg-bg-surface ${
                zoom > MIN_ZOOM ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
            >
              <div
                className="relative h-full w-full transition-transform duration-fast ease-out"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100})`,
                }}
              >
                <Image
                  src={activeImage.url}
                  alt={activeImage.alt || productTitle}
                  fill
                  sizes="90vw"
                  className="select-none object-contain"
                  draggable={false}
                />
              </div>
            </div>

            {images.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next image"
                className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-xs bg-bg-card text-text-primary shadow-dropdown hover:bg-bg-surface sm:right-8"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Mobile Zoom Controls */}
          <div className="flex items-center justify-center gap-2 pb-3 sm:hidden">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              className="flex h-9 w-10 items-center justify-center rounded-xs border border-white/15 bg-white/5 text-text-inverse disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="h-9 rounded-xs border border-accent-gold bg-white/5 px-3 font-mono text-xs font-semibold text-accent-gold"
            >
              {zoom}% · Reset
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              className="flex h-9 w-10 items-center justify-center rounded-xs border border-white/15 bg-white/5 text-text-inverse disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Bottom Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex items-center justify-center gap-2.5 overflow-x-auto border-t border-white/10 px-4 py-3">
              {images.map((img, idx) => (
                <button
                  key={img.id || img.url}
                  type="button"
                  onClick={() => {
                    setIndex(idx);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-xs border-2 bg-bg-surface sm:h-16 sm:w-16 ${
                    idx === index ? 'border-accent-gold' : 'border-white/20'
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt || productTitle}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
