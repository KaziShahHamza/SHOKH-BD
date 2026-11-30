// Dynamic Product Detail Page (/product/[slug]) rendering ProductDetailView.
// Supports any active SHOKH product slug with variant selection, zoom modal, and specs tabs.

import { ProductDetailView } from '@/components/pdp/ProductDetailView';

// --- Page ---

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}
