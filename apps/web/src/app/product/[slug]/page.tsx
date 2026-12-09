// Dynamic Product Detail Page (/product/[slug]) with server-side SEO metadata.
// Emits Product JSON-LD structured data and renders the interactive ProductDetailView.

import type { Metadata } from 'next';
import { ProductDetailView } from '@/components/pdp/ProductDetailView';
import {
  buildProductJsonLd,
  fetchProductBySlugServer,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';

// --- Types ---

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

// --- Dynamic SEO Metadata ---

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlugServer(slug);

  if (!product) {
    return {
      title: 'Product Details',
    };
  }

  const primaryImage =
    product.media.find((m) => m.isPrimary && m.type === 'IMAGE')?.url ??
    product.media.find((m) => m.type === 'IMAGE')?.url;
  const description = product.description.slice(0, 160).trim();
  const canonicalUrl = `${SITE_URL}/product/${product.slug}`;

  return {
    title: product.title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: `${product.title} | ${SITE_NAME}`,
      description,
      images: primaryImage ? [{ url: primaryImage, alt: product.title }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.title} | ${SITE_NAME}`,
      description,
      images: primaryImage ? [primaryImage] : [],
    },
  };
}

// --- Page ---

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await fetchProductBySlugServer(slug);
  const jsonLd = product ? buildProductJsonLd(product) : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductDetailView slug={slug} />
    </>
  );
}
