// Full-bleed auto-sliding hero banner with Framer Motion transitions and Unsplash imagery.
// Features animated 5s progress bars, dark scrim overlay, and 4-slide desktop filmstrip.

'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

// --- Slide Data (Curated Royalty-Free Unsplash Imagery) ---

interface HeroSlide {
  id: string;
  code: string;
  label: string;
  subtitle: string;
  headlineLine1: string;
  headlineLine2: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  imageUrl: string;
}

const SLIDE_DURATION_MS = 5000;
const LUXE_EASE = [0.22, 1, 0.36, 1] as const;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'watches',
    code: 'SLIDE 01',
    label: 'Matte Chrono Watches',
    subtitle: 'Precision steel timepieces',
    headlineLine1: 'Objects of Everyday',
    headlineLine2: 'Passion.',
    description:
      'Minimalist watches, UV400 eyewear, heavyweight tees & curated gift sets — Cash on Delivery across 64 districts of Bangladesh.',
    primaryCtaLabel: 'Shop Collection →',
    primaryCtaHref: '/shop',
    secondaryCtaLabel: 'Explore Gifts',
    secondaryCtaHref: '/category/gift',
    imageUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'glasses',
    code: 'SLIDE 02',
    label: 'UV400 Eyewear',
    subtitle: 'Hand-finished acetate frames',
    headlineLine1: 'Sharp Lines.',
    headlineLine2: 'UV400 Clarity.',
    description:
      'Lightweight optical-grade acetate sunglasses built for bright Dhaka afternoons and effortless everyday wear.',
    primaryCtaLabel: 'Shop Glasses →',
    primaryCtaHref: '/category/glasses',
    secondaryCtaLabel: 'View All',
    secondaryCtaHref: '/shop',
    imageUrl:
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'tshirts',
    code: 'SLIDE 03',
    label: '220 GSM Boxy Tees',
    subtitle: 'Combed cotton everyday fit',
    headlineLine1: 'Heavyweight',
    headlineLine2: '220 GSM Cotton.',
    description:
      'Breathable combed cotton silhouettes tailored for structure, drape, and humid Bangladesh summers.',
    primaryCtaLabel: 'Shop T-Shirts →',
    primaryCtaHref: '/category/tshirts',
    secondaryCtaLabel: 'Explore Watches',
    secondaryCtaHref: '/category/watches',
    imageUrl:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'gift',
    code: 'SLIDE 04',
    label: 'Curated Gift Sets',
    subtitle: 'Monochrome gift boxes',
    headlineLine1: 'Thoughtful',
    headlineLine2: 'Gift Editions.',
    description:
      'Monochrome gift boxes and collector pieces ready for doorstep delivery anywhere in Bangladesh.',
    primaryCtaLabel: 'Shop Gifts →',
    primaryCtaHref: '/category/gift',
    secondaryCtaLabel: 'Track Order',
    secondaryCtaHref: '/track-order',
    imageUrl:
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1600&q=80',
  },
];

// --- Component ---

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex(
      (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  }, []);

  useEffect(() => {
    if (isPaused) {
      return;
    }
    const timer = setInterval(nextSlide, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isPaused, activeIndex, nextSlide]);

  const current = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0]!;

  return (
    <section aria-label="Featured collections" className="-mt-14 lg:-mt-[72px]">
      {/* Full-Bleed Dark Editorial Banner */}
      <div className="relative overflow-hidden bg-bg-inverse text-text-inverse">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: LUXE_EASE }}
            className="pointer-events-none absolute inset-0"
          >
            <Image
              src={current.imageUrl}
              alt={current.label}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/90 via-[#0A0A0A]/70 to-[#0A0A0A]/35" />
          </motion.div>
        </AnimatePresence>

        <div className="relative mx-auto flex min-h-[100svh] max-w-container flex-col justify-between px-4 pb-12 pt-20 sm:px-6 lg:px-8 lg:pb-16 lg:pt-28">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: LUXE_EASE }}
              className="my-auto max-w-2xl py-6"
            >
              <p className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[1.4px] text-accent-gold">
                {current.code} · {current.label}
              </p>
              <h1 className="text-4xl font-medium leading-[1.08] tracking-[-1px] text-text-inverse sm:text-5xl lg:text-[52px]">
                {current.headlineLine1}
                <br />
                {current.headlineLine2}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-border-strong sm:text-base">
                {current.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href={current.primaryCtaHref}
                  className="inline-flex h-12 items-center justify-center rounded-xs bg-accent-gold px-7 text-sm font-semibold text-text-primary transition-all duration-fast hover:bg-accent-goldHover active:scale-[0.98]"
                >
                  {current.primaryCtaLabel}
                </Link>
                <Link
                  href={current.secondaryCtaHref}
                  className="inline-flex h-12 items-center justify-center rounded-xs border border-text-inverse/60 bg-bg-inverse/60 px-6 text-sm font-medium text-text-inverse transition-all duration-fast hover:border-text-inverse hover:bg-bg-inverse active:scale-[0.98]"
                >
                  {current.secondaryCtaLabel}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Controls */}
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="flex items-center justify-between pt-4"
          >
            <div
              className="flex items-center gap-2.5"
              role="tablist"
              aria-label="Hero slides"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Go to ${slide.label}`}
                    onClick={() => setActiveIndex(idx)}
                    className="relative h-[3px] w-10 overflow-hidden bg-text-inverse/30 sm:w-16"
                  >
                    {isActive && (
                      <motion.span
                        key={`${slide.id}-${isPaused ? 'paused' : 'play'}`}
                        initial={{ width: '0%' }}
                        animate={{ width: isPaused ? '50%' : '100%' }}
                        transition={{
                          duration: isPaused ? 0.2 : SLIDE_DURATION_MS / 1000,
                          ease: 'linear',
                        }}
                        className="absolute inset-y-0 left-0 bg-accent-gold"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="flex h-10 w-10 items-center justify-center rounded-xs border border-text-inverse/35 bg-bg-inverse/75 text-text-inverse transition-colors hover:border-text-inverse active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="flex h-10 w-10 items-center justify-center rounded-xs bg-bg-primary text-text-primary transition-colors hover:bg-bg-surface active:scale-95"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop 4-Slide Filmstrip Preview */}
      <div className="mx-auto hidden max-w-container px-4 pt-6 sm:px-6 lg:block lg:px-8">
        <div className="grid grid-cols-4 gap-6">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`flex items-center gap-3.5 rounded-xs border bg-bg-card p-3 text-left transition-all duration-fast ${
                  isActive
                    ? 'border-accent-gold ring-1 ring-accent-gold'
                    : 'border-border-subtle hover:border-border-strong'
                }`}
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xs bg-bg-inverse">
                  <Image
                    src={slide.imageUrl}
                    alt={slide.label}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p
                    className={`font-mono text-[10px] font-semibold ${
                      isActive ? 'text-accent-gold' : 'text-text-muted'
                    }`}
                  >
                    {slide.code}
                    {isActive ? ' (ACTIVE)' : ''}
                  </p>
                  <p className="truncate text-sm font-medium text-text-primary">
                    {slide.label}
                  </p>
                  <p className="truncate text-[11px] text-text-secondary">
                    {slide.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
