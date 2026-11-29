/**
 * Temporary Minimal Luxe landing page verifying Next.js, Tailwind tokens, and @shokh/shared.
 * Will be replaced by the full storefront home page in Milestone 1.3.
 */
import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@shokh/shared';

/**
 * Renders the Milestone 1.1 bootstrap verification view.
 */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-container flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-3 text-[11px] font-medium uppercase tracking-[0.1em] text-accent-gold">
        SHOKH • Minimal Luxe
      </span>
      <h1 className="mb-4 text-3xl font-medium tracking-tight text-text-primary md:text-5xl">
        Storefront &amp; API Monorepo Ready
      </h1>
      <p className="mb-8 max-w-md text-sm leading-relaxed text-text-secondary">
        Curated Watches, Glasses, T-Shirts, and Gifts with nationwide Cash on Delivery across
        Bangladesh.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {PRODUCT_CATEGORIES.map((category) => (
          <span
            key={category}
            className="rounded-sm border border-border-subtle bg-bg-card px-4 py-2 text-xs font-medium text-text-primary"
          >
            {CATEGORY_LABELS[category]}
          </span>
        ))}
      </div>
    </main>
  );
}
