// Admin Dashboard card surfacing Vercel Analytics, Speed Insights, GA4, GSC, and Meta Pixel.
// Displays live configuration status badges and quick-access links to external dashboards.

'use client';

import {
  Activity,
  BarChart3,
  ExternalLink,
  Gauge,
  Globe,
  Search,
} from 'lucide-react';

// --- Env-Driven Config ---

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const GSC_TOKEN = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

const VERCEL_ANALYTICS_URL =
  process.env.NEXT_PUBLIC_VERCEL_ANALYTICS_URL ||
  'https://vercel.com/dashboard';
const VERCEL_SPEED_URL =
  process.env.NEXT_PUBLIC_VERCEL_SPEED_INSIGHTS_URL ||
  'https://vercel.com/dashboard';
const GA_DASHBOARD_URL =
  process.env.NEXT_PUBLIC_GA_DASHBOARD_URL || 'https://analytics.google.com';
const GSC_DASHBOARD_URL =
  process.env.NEXT_PUBLIC_GSC_DASHBOARD_URL ||
  'https://search.google.com/search-console';

// --- Component ---

export function WebAnalyticsCard() {
  const items = [
    {
      name: 'Vercel Analytics',
      detail: 'Traffic & pageviews mounted globally',
      active: true,
      badge: 'MOUNTED',
      href: VERCEL_ANALYTICS_URL,
      icon: BarChart3,
    },
    {
      name: 'Vercel Speed Insights',
      detail: 'Core Web Vitals (LCP, INP, CLS)',
      active: true,
      badge: 'MOUNTED',
      href: VERCEL_SPEED_URL,
      icon: Gauge,
    },
    {
      name: 'Google Analytics (GA4)',
      detail: GA_ID ? `Tracking ${GA_ID} + e-commerce events` : 'Set NEXT_PUBLIC_GA_MEASUREMENT_ID',
      active: Boolean(GA_ID),
      badge: GA_ID ? 'ACTIVE' : 'NOT SET',
      href: GA_DASHBOARD_URL,
      icon: Activity,
    },
    {
      name: 'Google Search Console',
      detail: GSC_TOKEN
        ? 'Verification meta tag active'
        : 'Set NEXT_PUBLIC_GSC_VERIFICATION',
      active: Boolean(GSC_TOKEN),
      badge: GSC_TOKEN ? 'ACTIVE' : 'NOT SET',
      href: GSC_DASHBOARD_URL,
      icon: Search,
    },
  ];

  return (
    <section className="rounded-xs border border-border-subtle bg-bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[1.2px] text-accent-gold">
            TRAFFIC, PERFORMANCE &amp; SEO
          </p>
          <h2 className="mt-0.5 text-base font-medium text-text-primary">
            Web Analytics &amp; Search Indexing
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span
            className={`rounded-xs px-2 py-0.5 font-mono text-[10px] font-semibold ${
              META_PIXEL_ID
                ? 'bg-semantic-successBg text-semantic-success'
                : 'bg-bg-surface text-text-muted'
            }`}
          >
            Meta Pixel: {META_PIXEL_ID ? 'ACTIVE' : 'OFF'}
          </span>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xs border border-border-subtle bg-bg-primary px-2.5 py-1 font-mono text-[10px] text-text-secondary hover:border-border-strong hover:text-text-primary"
          >
            <Globe className="h-3 w-3" />
            <span>sitemap.xml</span>
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xs border border-border-subtle bg-bg-primary px-2.5 py-1 font-mono text-[10px] text-text-secondary hover:border-border-strong hover:text-text-primary"
          >
            <span>robots.txt</span>
          </a>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.name}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xs border border-border-subtle bg-bg-primary p-4 transition-colors hover:border-accent-gold hover:bg-bg-card"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Icon className="h-4 w-4 text-text-secondary transition-colors group-hover:text-accent-gold" />
                  <span
                    className={`rounded-xs px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                      item.active
                        ? 'bg-semantic-successBg text-semantic-success'
                        : 'bg-semantic-warningBg text-semantic-warning'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>
                <p className="mt-3 text-xs font-semibold text-text-primary">
                  {item.name}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
                  {item.detail}
                </p>
              </div>

              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] font-medium text-text-muted transition-colors group-hover:text-text-primary">
                <span>Open Dashboard</span>
                <ExternalLink className="h-3 w-3" />
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
