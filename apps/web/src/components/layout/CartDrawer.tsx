// Slide-over shopping bag drawer with Free Shipping progress bar and COD summary.
// Syncs with CartContext (localStorage) and StoreSettingsContext.

'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { formatAttributes, formatBdt } from '@/lib/format';

// --- Component ---

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();
  const { insideDhakaFee, outsideDhakaFee, freeShippingThreshold } =
    useStoreSettings();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    };
    if (isDrawerOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen, closeDrawer]);

  const hasThreshold =
    typeof freeShippingThreshold === 'number' && freeShippingThreshold > 0;
  const unlockedFreeShipping =
    hasThreshold && subtotal >= freeShippingThreshold;
  const remainingForFree = hasThreshold
    ? Math.max(0, freeShippingThreshold - subtotal)
    : 0;
  const progressPercent = hasThreshold
    ? Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))
    : 0;

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-bg-inverse/35"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-border-subtle bg-bg-card shadow-drawer"
          >
            {/* Header */}
            <div className="flex h-16 items-center justify-between border-b border-border-subtle px-6">
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  className="h-4 w-4 text-text-primary"
                  strokeWidth={1.6}
                />
                <h2 className="text-base font-medium text-text-primary">
                  Your Bag ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close bag"
                className="flex h-8 w-8 items-center justify-center rounded-xs text-text-secondary transition-colors hover:bg-bg-surface hover:text-text-primary"
              >
                <X className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {hasThreshold && items.length > 0 && (
              <div className="border-b border-border-subtle px-6 py-3.5">
                {unlockedFreeShipping ? (
                  <div className="flex items-center gap-2 rounded-xs border border-[#BBF7D0] bg-semantic-successBg px-3 py-2 text-xs font-medium text-semantic-success">
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2} />
                    <span>
                      Free Nationwide Bangladesh Shipping unlocked (Over{' '}
                      {formatBdt(freeShippingThreshold)})
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-text-secondary">
                      Add{' '}
                      <span className="font-semibold text-text-primary">
                        {formatBdt(remainingForFree)}
                      </span>{' '}
                      more for Free Nationwide Shipping
                    </p>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-surface">
                      <div
                        className="h-full bg-accent-gold transition-all duration-base ease-luxe"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Cart Items or Empty State */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-bg-surface text-text-secondary">
                    <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
                  </div>
                  <p className="mt-4 text-base font-medium text-text-primary">
                    Your bag is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-text-secondary">
                    Explore minimalist watches, glasses, t-shirts, and curated
                    gift sets.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeDrawer}
                    className="mt-6 inline-flex h-10 items-center justify-center rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover"
                  >
                    Browse Collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {items.map((item) => {
                    const attrLabel = formatAttributes(item.attributes);
                    return (
                      <li key={item.variantId} className="flex gap-4 py-4">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeDrawer}
                          className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xs border border-border-subtle bg-bg-surface"
                        >
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.title}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-text-muted">
                              SEVEN WEAR
                            </div>
                          )}
                        </Link>

                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link
                                href={`/product/${item.slug}`}
                                onClick={closeDrawer}
                                className="text-sm font-medium text-text-primary hover:underline"
                              >
                                {item.title}
                              </Link>
                              {attrLabel && (
                                <p className="mt-0.5 text-xs text-text-secondary">
                                  {attrLabel}
                                </p>
                              )}
                              <p className="mt-0.5 font-mono text-[10px] text-text-muted">
                                SKU: {item.sku}
                              </p>
                            </div>
                            <p className="shrink-0 text-sm font-semibold text-text-primary">
                              {formatBdt(item.unitPrice * item.quantity)}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex h-8 items-center rounded-xs border border-border-strong bg-bg-card">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.variantId,
                                    item.quantity - 1,
                                  )
                                }
                                aria-label={`Decrease ${item.title} quantity`}
                                className="flex h-full w-8 items-center justify-center text-text-primary hover:bg-bg-surface"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-medium text-text-primary">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.variantId,
                                    item.quantity + 1,
                                  )
                                }
                                disabled={item.quantity >= item.stock}
                                aria-label={`Increase ${item.title} quantity`}
                                className="flex h-full w-8 items-center justify-center text-text-primary hover:bg-bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.variantId)}
                              aria-label={`Remove ${item.title}`}
                              className="inline-flex items-center gap-1 text-xs text-text-muted underline transition-colors hover:text-semantic-danger"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && (
              <div className="border-t border-border-subtle bg-bg-primary px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">Subtotal</span>
                    <span className="font-semibold text-text-primary">
                      {formatBdt(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">
                      Estimated Delivery
                    </span>
                    {unlockedFreeShipping ? (
                      <span className="font-medium text-semantic-success">
                        FREE
                      </span>
                    ) : (
                      <span className="text-text-secondary">
                        Dhaka {formatBdt(insideDhakaFee)} · Outside{' '}
                        {formatBdt(outsideDhakaFee)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="flex h-11 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover"
                  >
                    Proceed to Checkout →
                  </Link>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="flex h-10 w-full items-center justify-center rounded-xs border border-border-strong bg-bg-card text-xs font-medium text-text-primary transition-colors hover:bg-bg-surface"
                  >
                    Continue Shopping
                  </button>
                </div>

                <p className="mt-3 text-center font-mono text-[10px] text-text-muted">
                  PAYMENT: CASH ON DELIVERY (COD) · 7-DAY EXCHANGE
                </p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
