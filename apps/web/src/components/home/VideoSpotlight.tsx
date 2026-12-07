// Editorial YouTube spotlight banner on the SHOKH home page.
// Uses a lightweight facade until clicked to keep initial page load fast.

'use client';

import { Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { LuxeReveal } from '@/components/motion/LuxeMotion';

// --- Component ---

export function VideoSpotlight() {
  const [isPreviewActive, setIsPreviewActive] = useState(false);

  return (
    <LuxeReveal>
      <section className="mx-auto max-w-container px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <div className="grid grid-cols-1 overflow-hidden rounded-xs border border-border-subtle bg-bg-card lg:grid-cols-12">
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-5 lg:px-14 lg:py-16">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-accent-gold">
              SPOTLIGHT · YOUTUBE PREVIEW
            </p>
            <h2 className="mt-4 text-2xl font-medium leading-tight tracking-[-0.6px] text-text-primary sm:text-[32px]">
              Crafted for Daily
              <br />
              Wear &amp; Gifting.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary">
              Take a closer look at our Matte Chrono 40mm, UV400 eyewear frames,
              and gift-ready monochrome packaging.
            </p>
            <div className="mt-8">
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center rounded-xs bg-accent-primary px-7 text-[13px] font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover"
              >
                Explore Spotlight →
              </Link>
            </div>
          </div>

          <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-bg-surface lg:col-span-7 lg:min-h-[420px]">
            {!isPreviewActive ? (
              <button
                type="button"
                onClick={() => setIsPreviewActive(true)}
                aria-label="Play product spotlight preview"
                className="group relative flex h-full w-full flex-col items-center justify-center gap-4 focus-visible:outline-none"
              >
                <Image
                  src="https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=1200&q=80"
                  alt="SEVEN WEAR Studio Lookbook"
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover opacity-80 transition-transform duration-slow ease-luxe group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-bg-inverse/45" />
                <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-accent-gold text-text-primary shadow-dropdown transition-transform duration-base ease-luxe group-hover:scale-105">
                  <Play className="ml-0.5 h-6 w-6 fill-current" />
                </span>
                <span className="relative z-10 font-mono text-[11px] uppercase tracking-wider text-text-inverse">
                  SEVEN WEAR STUDIO LOOKBOOK
                </span>
              </button>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-bg-inverse p-8 text-center text-text-inverse">
                <p className="font-mono text-xs uppercase tracking-wider text-accent-gold">
                  CURATED FOR BANGLADESH
                </p>
                <p className="mt-3 max-w-md text-sm text-border-strong">
                  Individual product YouTube lookbook videos are embedded
                  directly on each product detail page for zero-bloat browsing.
                </p>
                <Link
                  href="/shop"
                  className="mt-6 inline-flex h-10 items-center justify-center rounded-xs bg-accent-gold px-6 text-xs font-semibold text-text-primary hover:bg-accent-goldHover"
                >
                  Browse Products with Video →
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </LuxeReveal>
  );
}
