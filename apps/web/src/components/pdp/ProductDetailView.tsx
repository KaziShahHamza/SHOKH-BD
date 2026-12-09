// Product Detail Page (PDP) interactive view for /product/[slug].
// Connects ProductGallery, variant selectors, CartContext, COD checkout, and ProductTabs.

'use client';

import {
  CATEGORY_LABELS,
  type Product,
  type ProductMedia,
  type ProductVariant,
  type ProductWithVariants,
} from '@shokh/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '@/components/product/ProductCard';
import { useCart } from '@/context/CartContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { trackAddToCart, trackViewItem } from '@/lib/analytics';
import { api } from '@/lib/api';
import { formatAttributes } from '@/lib/format';
import { ProductGallery } from './ProductGallery';
import { ProductPurchasePanel } from './ProductPurchasePanel';
import { ProductTabs } from './ProductTabs';
import { ProductVideosSection } from './ProductVideosSection';

// --- Helpers ---

function collectAttributeGroups(
  variants: ProductVariant[],
): Array<{ name: string; values: string[] }> {
  const map = new Map<string, Set<string>>();
  for (const variant of variants) {
    for (const [key, value] of Object.entries(variant.attributes)) {
      if (!value) {
        continue;
      }
      if (!map.has(key)) {
        map.set(key, new Set());
      }
      map.get(key)!.add(value);
    }
  }
  return Array.from(map.entries()).map(([name, values]) => ({
    name,
    values: Array.from(values),
  }));
}

// --- Component ---

export function ProductDetailView({ slug }: { slug: string }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { insideDhakaFee, outsideDhakaFee, freeShippingThreshold } =
    useStoreSettings();

  const [product, setProduct] = useState<ProductWithVariants | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setNotFoundError(false);

    api
      .get<{ product: ProductWithVariants }>(`/products/${slug}`)
      .then((data) => {
        if (!active) {
          return;
        }
        const loaded = data.product;
        setProduct(loaded);
        trackViewItem({
          id: loaded.id,
          title: loaded.title,
          category: loaded.category,
          price: loaded.basePrice,
        });

        const defaultVariant =
          loaded.variants.find((v) => v.stock > 0) ?? loaded.variants[0];
        if (defaultVariant) {
          setSelectedVariantId(defaultVariant.id);
        }
        setGalleryIndex(0);
        setQuantity(1);

        api
          .get<{ items: Product[] }>(
            `/products?category=${loaded.category}&limit=5`,
          )
          .then((rel) => {
            if (active) {
              setRelatedProducts(
                (rel.items ?? []).filter((p) => p.id !== loaded.id).slice(0, 4),
              );
            }
          })
          .catch(() => {
            if (active) {
              setRelatedProducts([]);
            }
          });
      })
      .catch(() => {
        if (active) {
          setNotFoundError(true);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const galleryMedia = useMemo<ProductMedia[]>(() => {
    if (!product) {
      return [];
    }
    const base = [...product.media].sort((a, b) => a.sortOrder - b.sortOrder);
    for (const variant of product.variants) {
      if (
        variant.imageUrl &&
        !base.some((item) => item.url === variant.imageUrl)
      ) {
        base.push({
          id: `variant-${variant.id}`,
          type: 'IMAGE',
          source: 'EXTERNAL_URL',
          url: variant.imageUrl,
          alt: `${product.title} ${formatAttributes(variant.attributes)}`,
          isPrimary: false,
          sortOrder: base.length,
        });
      }
    }
    return base;
  }, [product]);

  const activeVariant = useMemo(() => {
    if (!product || product.variants.length === 0) {
      return null;
    }
    return (
      product.variants.find((v) => v.id === selectedVariantId) ??
      product.variants[0] ??
      null
    );
  }, [product, selectedVariantId]);

  const attributeGroups = useMemo(
    () => (product ? collectAttributeGroups(product.variants) : []),
    [product],
  );

  const handleSelectAttribute = (attrName: string, attrValue: string) => {
    if (!product || !activeVariant) {
      return;
    }
    const desired = { ...activeVariant.attributes, [attrName]: attrValue };
    const exactMatch = product.variants.find((variant) =>
      Object.entries(desired).every(
        ([key, val]) => variant.attributes[key] === val,
      ),
    );
    const fallbackMatch = product.variants.find(
      (variant) => variant.attributes[attrName] === attrValue,
    );
    const nextVariant = exactMatch ?? fallbackMatch;
    if (!nextVariant) {
      return;
    }
    setSelectedVariantId(nextVariant.id);
    setQuantity((prev) =>
      Math.max(1, Math.min(prev, Math.max(1, nextVariant.stock))),
    );

    if (nextVariant.imageUrl) {
      const idx = galleryMedia.findIndex(
        (item) => item.url === nextVariant.imageUrl,
      );
      if (idx !== -1) {
        setGalleryIndex(idx);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-square animate-pulse rounded-xs bg-bg-surface lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-32 animate-pulse rounded-xs bg-bg-surface" />
            <div className="h-8 w-3/4 animate-pulse rounded-xs bg-bg-surface" />
            <div className="h-7 w-28 animate-pulse rounded-xs bg-bg-surface" />
            <div className="h-24 w-full animate-pulse rounded-xs bg-bg-surface" />
          </div>
        </div>
      </div>
    );
  }

  if (notFoundError || !product || !activeVariant) {
    return (
      <div className="mx-auto max-w-container px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-medium text-text-primary">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          This item may have been removed or is no longer available.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const unitPrice = activeVariant.priceOverride ?? product.basePrice;
  const isOutOfStock = activeVariant.stock <= 0;
  const primaryImageUrl =
    activeVariant.imageUrl ??
    galleryMedia.find((item) => item.type === 'IMAGE')?.url;

  const buildCartPayload = () => ({
    productId: product.id,
    variantId: activeVariant.id,
    slug: product.slug,
    title: product.title,
    sku: activeVariant.sku,
    attributes: activeVariant.attributes,
    unitPrice,
    quantity,
    stock: activeVariant.stock,
    imageUrl: primaryImageUrl,
  });

  const handleAddToBag = () => {
    if (isOutOfStock) {
      return;
    }
    addItem(buildCartPayload(), true);
    trackAddToCart({
      id: product.id,
      title: product.title,
      variant: formatAttributes(activeVariant.attributes) || activeVariant.sku,
      price: unitPrice,
      quantity,
    });
  };

  const handleOrderNowCod = () => {
    if (isOutOfStock) {
      return;
    }
    addItem(buildCartPayload(), false);
    trackAddToCart({
      id: product.id,
      title: product.title,
      variant: formatAttributes(activeVariant.attributes) || activeVariant.sku,
      price: unitPrice,
      quantity,
    });
    router.push('/checkout');
  };

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-text-secondary">
        <Link href="/" className="hover:text-text-primary">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/category/${product.category}`}
          className="hover:text-text-primary"
        >
          {CATEGORY_LABELS[product.category] ?? product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text-primary">{product.title}</span>
      </nav>

      {/* Product Hero */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery
            media={galleryMedia}
            productTitle={product.title}
            activeIndex={galleryIndex}
            onSelectIndex={setGalleryIndex}
            activeVariantLabel={formatAttributes(activeVariant.attributes)}
          />
        </div>

        {/* Right Purchase Panel */}
        <ProductPurchasePanel
          product={product}
          activeVariant={activeVariant}
          attributeGroups={attributeGroups}
          quantity={quantity}
          onQuantityChange={setQuantity}
          onSelectAttribute={handleSelectAttribute}
          onAddToBag={handleAddToBag}
          onOrderNowCod={handleOrderNowCod}
          insideDhakaFee={insideDhakaFee}
          outsideDhakaFee={outsideDhakaFee}
          freeShippingThreshold={freeShippingThreshold}
        />
      </div>

      {/* Dedicated Product Videos Section (Shown Only If Product Has Videos) */}
      <ProductVideosSection
        media={product.media}
        productTitle={product.title}
      />

      {/* StarTech-Style Specification & Description Tabs */}
      <ProductTabs
        product={product}
        activeSku={activeVariant.sku}
        isInStock={!isOutOfStock}
      />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="text-xl font-medium tracking-[-0.4px] text-text-primary">
              You May Also Like
            </h2>
            <Link
              href={`/category/${product.category}`}
              className="text-xs text-text-secondary underline hover:text-text-primary"
            >
              View Category →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
