// SEVEN WEAR Home page composing HeroSlider, CategoryShowcase, NewArrivals,
// curated Watches/Glasses/T-Shirts rows, COD strip, and VideoSpotlight.

import type { Product } from '@shokh/shared';
import { CategoryProductsSection } from '@/components/home/CategoryProductsSection';
import { CategoryShowcase } from '@/components/home/CategoryShowcase';
import { CodValueStrip } from '@/components/home/CodValueStrip';
import { HeroSlider } from '@/components/home/HeroSlider';
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection';
import { VideoSpotlight } from '@/components/home/VideoSpotlight';

// --- Server-Side Home Product Fetcher ---

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

async function fetchHomeRow(query: string): Promise<Product[] | undefined> {
  try {
    const res = await fetch(`${API_BASE_URL}/products?${query}`, {
      next: { revalidate: 120 },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) {
      return undefined;
    }
    const data = (await res.json()) as { items?: Product[] };
    return data.items ?? [];
  } catch {
    return undefined;
  }
}

// --- Page ---

export default async function HomePage() {
  const [newArrivals, watches, glasses, tshirts] = await Promise.all([
    fetchHomeRow('sort=newest&limit=4'),
    fetchHomeRow('category=watches&sort=newest&limit=4'),
    fetchHomeRow('category=glasses&sort=newest&limit=4'),
    fetchHomeRow('category=tshirts&sort=newest&limit=4'),
  ]);

  return (
    <div>
      <HeroSlider />
      <NewArrivalsSection initialProducts={newArrivals} />
      <CategoryShowcase />
      <CategoryProductsSection
        category="watches"
        title="Watches"
        initialProducts={watches}
      />
      <CategoryProductsSection
        category="glasses"
        title="Glasses"
        initialProducts={glasses}
      />
      <CategoryProductsSection
        category="tshirts"
        title="T-Shirts"
        initialProducts={tshirts}
      />
      <CodValueStrip />
      <VideoSpotlight />
    </div>
  );
}
