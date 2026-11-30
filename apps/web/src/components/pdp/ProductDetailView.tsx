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
import { Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '@/components/product/ProductCard';
import { useCart } from '@/context/CartContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { api } from '@/lib/api';
import { formatAttributes, formatBdt } from '@/lib/format';
import { ProductGallery } from './ProductGallery';
import { ProductTabs } from './ProductTabs';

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
  const hasDiscount =
    typeof product.compareAtPrice === 'number' &&
    product.compareAtPrice > unitPrice;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - unitPrice) / product.compareAtPrice!) * 100,
      )
    : 0;
  const isOutOfStock = activeVariant.stock <= 0;
  const isLowStock =
    activeVariant.stock > 0 &&
    activeVariant.stock <= activeVariant.lowStockThreshold;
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
  };

  const handleOrderNowCod = () => {
    if (isOutOfStock) {
      return;
    }
    addItem(buildCartPayload(), false);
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
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              {CATEGORY_LABELS[product.category] ?? product.category} · SKU:{' '}
              {activeVariant.sku}
            </span>

            {isOutOfStock ? (
              <span className="rounded-xs border border-border-subtle bg-bg-surface px-2.5 py-1 text-[10px] font-semibold text-text-muted">
                OUT OF STOCK
              </span>
            ) : isLowStock ? (
              <span className="rounded-xs bg-semantic-warningBg px-2.5 py-1 text-[10px] font-semibold text-semantic-warning">
                ONLY {activeVariant.stock} LEFT
              </span>
            ) : (
              <span className="rounded-xs bg-semantic-successBg px-2.5 py-1 text-[10px] font-semibold text-semantic-success">
                IN STOCK
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-medium tracking-[-0.6px] text-text-primary sm:text-[30px]">
            {product.title}
          </h1>

          {/* Price Row */}
          <div className="mt-4 flex items-center gap-3">
            <span className="text-2xl font-semibold text-text-primary">
              {formatBdt(unitPrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-text-muted line-through">
                  {formatBdt(product.compareAtPrice!)}
                </span>
                <span className="rounded-xs bg-accent-gold px-2 py-0.5 text-[11px] font-semibold text-text-primary">
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>

          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-text-secondary">
            {product.description}
          </p>

          <div className="my-6 border-t border-border-subtle" />

          {/* Variant Selectors */}
          {attributeGroups.length > 0 && (
            <div className="space-y-5">
              {attributeGroups.map((group) => {
                const selectedVal = activeVariant.attributes[group.name];
                return (
                  <div key={group.name}>
                    <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-text-primary">
                      {group.name}:{' '}
                      <span className="font-normal text-text-secondary">
                        {selectedVal}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {group.values.map((val) => {
                        const isSelected = selectedVal === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() =>
                              handleSelectAttribute(group.name, val)
                            }
                            className={`h-10 rounded-xs border px-4 text-[13px] transition-colors ${
                              isSelected
                                ? 'border-accent-gold bg-bg-inverse font-medium text-text-inverse ring-1 ring-accent-gold'
                                : 'border-border-strong bg-bg-card text-text-primary hover:border-text-primary'
                            }`}
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quantity + Add to Bag */}
          <div className="mt-7 flex items-center gap-3">
            <div className="flex h-12 w-32 items-center justify-between rounded-xs border border-border-strong bg-bg-card px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={isOutOfStock || quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-xs text-text-primary hover:bg-bg-surface disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-medium text-text-primary">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(activeVariant.stock, q + 1))
                }
                disabled={isOutOfStock || quantity >= activeVariant.stock}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-xs text-text-primary hover:bg-bg-surface disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              disabled={isOutOfStock}
              className="flex h-12 flex-1 items-center justify-center rounded-xs bg-accent-gold text-sm font-semibold text-text-primary transition-colors hover:bg-accent-goldHover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
            </button>
          </div>

          {/* Primary COD CTA */}
          <button
            type="button"
            onClick={handleOrderNowCod}
            disabled={isOutOfStock}
            className="mt-3 flex h-12 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Order Now — Cash on Delivery
          </button>

          {/* BD Delivery Info Card */}
          <div className="mt-6 rounded-xs border border-border-subtle bg-bg-surface px-5 py-4">
            <p className="text-[13px] font-medium text-text-primary">
              Nationwide Bangladesh Delivery (COD)
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Inside Dhaka: {formatBdt(insideDhakaFee)} (1–2 days) · Outside
              Dhaka: {formatBdt(outsideDhakaFee)} (2–4 days)
              {freeShippingThreshold
                ? ` · Free over ${formatBdt(freeShippingThreshold)}`
                : ''}
            </p>
          </div>
        </div>
      </div>

      {/* StarTech-Style Specification, Description & Video Tabs */}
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
