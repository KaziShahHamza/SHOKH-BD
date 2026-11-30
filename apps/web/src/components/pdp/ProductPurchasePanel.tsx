// Right-column PDP Purchase Panel with variant selectors, quantity stepper, and COD CTAs.
// Extracted from ProductDetailView to keep components modular and under 350 lines.

import {
  CATEGORY_LABELS,
  type ProductVariant,
  type ProductWithVariants,
} from '@shokh/shared';
import { Minus, Plus } from 'lucide-react';
import { formatBdt } from '@/lib/format';

// --- Props ---

interface ProductPurchasePanelProps {
  product: ProductWithVariants;
  activeVariant: ProductVariant;
  attributeGroups: Array<{ name: string; values: string[] }>;
  quantity: number;
  onQuantityChange: (next: number) => void;
  onSelectAttribute: (name: string, value: string) => void;
  onAddToBag: () => void;
  onOrderNowCod: () => void;
  insideDhakaFee: number;
  outsideDhakaFee: number;
  freeShippingThreshold: number | null;
}

// --- Component ---

export function ProductPurchasePanel({
  product,
  activeVariant,
  attributeGroups,
  quantity,
  onQuantityChange,
  onSelectAttribute,
  onAddToBag,
  onOrderNowCod,
  insideDhakaFee,
  outsideDhakaFee,
  freeShippingThreshold,
}: ProductPurchasePanelProps) {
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

  return (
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
                        onClick={() => onSelectAttribute(group.name, val)}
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

      <div className="mt-7 flex items-center gap-3">
        <div className="flex h-12 w-32 items-center justify-between rounded-xs border border-border-strong bg-bg-card px-2">
          <button
            type="button"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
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
              onQuantityChange(Math.min(activeVariant.stock, quantity + 1))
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
          onClick={onAddToBag}
          disabled={isOutOfStock}
          className="flex h-12 flex-1 items-center justify-center rounded-xs bg-accent-gold text-sm font-semibold text-text-primary transition-colors hover:bg-accent-goldHover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
        </button>
      </div>

      <button
        type="button"
        onClick={onOrderNowCod}
        disabled={isOutOfStock}
        className="mt-3 flex h-12 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:cursor-not-allowed disabled:opacity-50"
      >
        Order Now — Cash on Delivery
      </button>

      <div className="mt-6 rounded-xs border border-border-subtle bg-bg-surface px-5 py-4">
        <p className="text-[13px] font-medium text-text-primary">
          Nationwide Bangladesh Delivery (COD)
        </p>
        <p className="mt-1 text-xs text-text-secondary">
          Inside Dhaka: {formatBdt(insideDhakaFee)} (1–2 days) · Outside Dhaka:{' '}
          {formatBdt(outsideDhakaFee)} (2–4 days)
          {freeShippingThreshold
            ? ` · Free over ${formatBdt(freeShippingThreshold)}`
            : ''}
        </p>
      </div>
    </div>
  );
}
