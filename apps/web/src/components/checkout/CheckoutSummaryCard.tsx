// Right-column Checkout Order Summary card with itemized list and live BD delivery fee.
// Extracted from CheckoutView to keep components modular and under 350 lines.

import type { DeliveryZone } from '@shokh/shared';
import Image from 'next/image';
import type { CartItem } from '@/context/CartContext';
import { formatAttributes, formatBdt } from '@/lib/format';

// --- Props ---

interface CheckoutSummaryCardProps {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  zone: DeliveryZone;
  deliveryFee: number;
  qualifiesForFreeShipping: boolean;
  freeShippingThreshold: number | null;
  totalPayable: number;
  errorMessage: string;
  isSubmitting: boolean;
}

// --- Component ---

export function CheckoutSummaryCard({
  items,
  itemCount,
  subtotal,
  zone,
  deliveryFee,
  qualifiesForFreeShipping,
  freeShippingThreshold,
  totalPayable,
  errorMessage,
  isSubmitting,
}: CheckoutSummaryCardProps) {
  return (
    <div className="lg:col-span-5">
      <div className="sticky top-24 rounded-xs border border-border-subtle bg-bg-card p-6">
        <h2 className="text-lg font-medium text-text-primary">
          Order Summary ({itemCount} {itemCount === 1 ? 'item' : 'items'})
        </h2>

        <ul className="mt-5 divide-y divide-border-subtle">
          {items.map((item) => {
            const attrText = formatAttributes(item.attributes);
            return (
              <li key={item.variantId} className="flex gap-3.5 py-3.5">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xs border border-border-subtle bg-bg-surface">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[9px] text-text-muted">
                      SEVEN WEAR
                    </div>
                  )}
                </div>
                <div className="flex flex-1 items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {attrText ? `${attrText} · ` : ''}Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-medium text-text-primary">
                    {formatBdt(item.unitPrice * item.quantity)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 space-y-2.5 border-t border-border-subtle pt-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">Subtotal</span>
            <span className="font-medium text-text-primary">
              {formatBdt(subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">
              Delivery (
              {zone === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka'})
            </span>
            {qualifiesForFreeShipping ? (
              <span className="font-medium text-semantic-success">
                FREE (Over {formatBdt(freeShippingThreshold!)})
              </span>
            ) : (
              <span className="font-medium text-text-primary">
                {formatBdt(deliveryFee)}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border-strong pt-4">
          <span className="text-base font-medium text-text-primary">
            Total Payable (COD)
          </span>
          <span className="text-2xl font-semibold text-text-primary">
            {formatBdt(totalPayable)}
          </span>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-xs border border-semantic-danger/30 bg-semantic-dangerBg px-3.5 py-2.5 text-xs font-medium text-semantic-danger"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Placing Order...' : 'Place Order — Cash on Delivery'}
        </button>

        <p className="mt-3 text-center text-xs text-text-muted">
          Estimated delivery:{' '}
          {zone === 'INSIDE_DHAKA'
            ? '1–2 business days inside Dhaka.'
            : '2–4 business days outside Dhaka.'}
        </p>
      </div>
    </div>
  );
}
