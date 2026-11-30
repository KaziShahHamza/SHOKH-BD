// Full-bleed auto-sliding hero banner and 4-slide filmstrip preview.
// Matches Figma 01-landing-desktop.svg Minimal Luxe editorial hero layout.

'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

// --- Slide Data ---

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
  accentGradient: string;
}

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
    accentGradient:
      'radial-gradient(circle at 80% 35%, rgba(200, 169, 107, 0.22), transparent 55%)',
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
    accentGradient:
      'radial-gradient(circle at 75% 40%, rgba(200, 169, 107, 0.18), transparent 52%)',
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
    accentGradient:
      'radial-gradient(circle at 82% 30%, rgba(200, 169, 107, 0.2), transparent 55%)',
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
    accentGradient:
      'radial-gradient(circle at 78% 45%, rgba(200, 169, 107, 0.24), transparent 54%)',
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
    const timer = setInterval(nextSlide, 6000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const current = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0]!;

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured collections"
    >
      {/* Full-Bleed Dark Editorial Banner */}
      <div className="relative overflow-hidden bg-bg-inverse text-text-inverse">
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-slow"
          style={{ backgroundImage: current.accentGradient }}
        />

        <div className="relative mx-auto flex min-h-[420px] max-w-container flex-col justify-between px-4 py-12 sm:px-6 lg:min-h-[560px] lg:px-8 lg:py-16">
          <div className="my-auto max-w-2xl py-6">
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
                className="inline-flex h-12 items-center justify-center rounded-xs bg-accent-gold px-7 text-sm font-semibold text-text-primary transition-colors duration-fast hover:bg-accent-goldHover"
              >
                {current.primaryCtaLabel}
              </Link>
              <Link
                href={current.secondaryCtaHref}
                className="inline-flex h-12 items-center justify-center rounded-xs border border-text-inverse/60 bg-bg-inverse/60 px-6 text-sm font-medium text-text-inverse transition-colors duration-fast hover:border-text-inverse hover:bg-bg-inverse"
              >
                {current.secondaryCtaLabel}
              </Link>
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="flex items-center justify-between pt-4">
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
                    className={`h-[3px] w-10 transition-colors sm:w-16 ${
                      isActive
                        ? 'bg-accent-gold'
                        : 'bg-text-inverse/30 hover:bg-text-inverse/50'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="flex h-10 w-10 items-center justify-center rounded-xs border border-text-inverse/35 bg-bg-inverse/75 text-text-inverse transition-colors hover:border-text-inverse"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="flex h-10 w-10 items-center justify-center rounded-xs bg-bg-primary text-text-primary transition-colors hover:bg-bg-surface"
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
                className={`flex items-center gap-3.5 rounded-xs border bg-bg-card p-3 text-left transition-colors ${
                  isActive
                    ? 'border-accent-gold ring-1 ring-accent-gold'
                    : 'border-border-subtle hover:border-border-strong'
                }`}
              >
                <div
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xs font-mono text-xs font-semibold ${
                    isActive
                      ? 'bg-bg-inverse text-accent-gold'
                      : 'bg-bg-surface text-text-muted'
                  }`}
                >
                  0{idx + 1}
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
