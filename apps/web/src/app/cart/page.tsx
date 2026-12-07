// Full-page Shopping Bag view (/cart) matching Figma 04b-cart-desktop.svg.
// Syncs with CartContext and displays Free Shipping progress and COD summary.

'use client';

import { Check, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { formatAttributes, formatBdt } from '@/lib/format';

// --- Page ---

export default function CartPage() {
  const { items, itemCount, subtotal, updateQuantity, removeItem } = useCart();
  const { insideDhakaFee, outsideDhakaFee, freeShippingThreshold } =
    useStoreSettings();

  const hasThreshold =
    typeof freeShippingThreshold === 'number' && freeShippingThreshold > 0;
  const unlockedFreeShipping =
    hasThreshold && subtotal >= freeShippingThreshold;
  const remainingForFree = hasThreshold
    ? Math.max(0, freeShippingThreshold - subtotal)
    : 0;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-container px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-bg-surface text-text-secondary">
          <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <h1 className="mt-4 text-2xl font-medium text-text-primary">
          Your Bag is Empty
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Explore minimalist watches, glasses, t-shirts, and gift sets.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xs bg-accent-primary px-7 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
        >
          Continue Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <nav aria-label="Breadcrumb" className="text-xs text-text-secondary">
            <Link href="/" className="hover:text-text-primary">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-text-primary">Shopping Bag</span>
          </nav>
          <h1 className="mt-2 text-2xl font-medium tracking-[-0.6px] text-text-primary sm:text-[32px]">
            Your Bag ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </h1>
        </div>
        <Link
          href="/shop"
          className="text-xs font-medium text-text-primary underline hover:text-accent-gold sm:text-[13px]"
        >
          Continue Shopping →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Column */}
        <div className="lg:col-span-8">
          {hasThreshold && (
            <div className="mb-5">
              {unlockedFreeShipping ? (
                <div className="flex items-center gap-2 rounded-xs border border-[#BBF7D0] bg-semantic-successBg px-4 py-3 text-xs font-medium text-semantic-success sm:text-[13px]">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>
                    You unlocked Free Nationwide Bangladesh Shipping (Order over{' '}
                    {formatBdt(freeShippingThreshold)})
                  </span>
                </div>
              ) : (
                <div className="rounded-xs border border-border-subtle bg-bg-card px-4 py-3 text-xs text-text-secondary">
                  Add{' '}
                  <span className="font-semibold text-text-primary">
                    {formatBdt(remainingForFree)}
                  </span>{' '}
                  more to unlock Free Nationwide Shipping.
                </div>
              )}
            </div>
          )}

          <div className="divide-y divide-border-subtle rounded-xs border border-border-subtle bg-bg-card">
            {items.map((item) => {
              const attrText = formatAttributes(item.attributes);
              return (
                <div
                  key={item.variantId}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex gap-4">
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xs border border-border-subtle bg-bg-surface"
                    >
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-text-muted">
                          SEVEN WEAR
                        </div>
                      )}
                    </Link>
                    <div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-sm font-medium text-text-primary hover:underline sm:text-[15px]"
                      >
                        {item.title}
                      </Link>
                      {attrText && (
                        <p className="mt-1 text-xs text-text-secondary">
                          {attrText}
                        </p>
                      )}
                      <p className="mt-1 font-mono text-[11px] text-text-muted">
                        SKU: {item.sku}
                      </p>
                      <p className="mt-2 text-xs font-medium text-text-primary sm:hidden">
                        {formatBdt(item.unitPrice)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-6 sm:justify-end">
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="inline-flex h-9 items-center rounded-xs border border-border-strong bg-bg-card">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          aria-label={`Decrease ${item.title} quantity`}
                          className="flex h-full w-8 items-center justify-center hover:bg-bg-surface"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label={`Increase ${item.title} quantity`}
                          className="flex h-full w-8 items-center justify-center hover:bg-bg-surface disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="inline-flex items-center gap-1 text-[11px] text-text-muted underline hover:text-semantic-danger"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <p className="w-24 text-right text-sm font-semibold text-text-primary sm:text-[15px]">
                      {formatBdt(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xs border border-border-subtle bg-bg-surface px-5 py-4 text-xs text-text-secondary">
            All-Bangladesh Cash on Delivery · Inside Dhaka{' '}
            {formatBdt(insideDhakaFee)} · Outside Dhaka{' '}
            {formatBdt(outsideDhakaFee)} · 7-Day Easy Exchange
          </div>
        </div>

        {/* Right Summary Column */}
        <div className="lg:col-span-4">
          <div className="rounded-xs border border-border-subtle bg-bg-card p-6">
            <h2 className="text-lg font-medium text-text-primary">
              Order Summary
            </h2>
            <div className="mt-5 space-y-3 border-t border-border-subtle pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">
                  Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                </span>
                <span className="font-medium text-text-primary">
                  {formatBdt(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Estimated Delivery</span>
                {unlockedFreeShipping ? (
                  <span className="font-medium text-semantic-success">
                    FREE
                  </span>
                ) : (
                  <span className="text-xs text-text-secondary">
                    {formatBdt(insideDhakaFee)} – {formatBdt(outsideDhakaFee)}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border-strong pt-4">
              <span className="text-base font-medium text-text-primary">
                Estimated Total (COD)
              </span>
              <span className="text-2xl font-semibold text-text-primary">
                {formatBdt(subtotal)}
              </span>
            </div>

            <div className="mt-6 space-y-2.5">
              <Link
                href="/checkout"
                className="flex h-12 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse hover:bg-accent-primaryHover"
              >
                Proceed to Checkout →
              </Link>
              <Link
                href="/shop"
                className="flex h-11 w-full items-center justify-center rounded-xs border border-border-strong bg-bg-card text-xs font-medium text-text-primary hover:bg-bg-surface"
              >
                Continue Shopping
              </Link>
            </div>

            <p className="mt-4 text-center font-mono text-[10px] text-text-muted">
              PAYMENT: CASH ON DELIVERY (COD)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
