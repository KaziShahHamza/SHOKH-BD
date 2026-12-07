// SEVEN WEAR Home page composing HeroSlider, CategoryShowcase, NewArrivals,
// curated Watches/Glasses/T-Shirts rows, COD strip, and VideoSpotlight.

import { CategoryProductsSection } from '@/components/home/CategoryProductsSection';
import { CategoryShowcase } from '@/components/home/CategoryShowcase';
import { CodValueStrip } from '@/components/home/CodValueStrip';
import { HeroSlider } from '@/components/home/HeroSlider';
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection';
import { VideoSpotlight } from '@/components/home/VideoSpotlight';

// --- Page ---

export default function HomePage() {
  return (
    <div>
      <HeroSlider />
      <CategoryShowcase />
      <NewArrivalsSection />
      <CategoryProductsSection category="watches" title="Watches" />
      <CategoryProductsSection category="glasses" title="Glasses" />
      <CategoryProductsSection category="tshirts" title="T-Shirts" />
      <CodValueStrip />
      <VideoSpotlight />
    </div>
  );
}
