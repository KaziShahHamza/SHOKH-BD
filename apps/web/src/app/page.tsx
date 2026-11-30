// SHOKH Home page composing HeroSlider, CategoryShowcase, NewArrivals, COD strip, and VideoSpotlight.
// Matches Minimal Luxe Figma 01-landing-desktop.svg and 01-landing-mobile.svg.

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
      <CodValueStrip />
      <VideoSpotlight />
    </div>
  );
}
