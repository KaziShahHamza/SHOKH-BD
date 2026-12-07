// Visual 4-step COD order status timeline and summary card.
// Matches Minimal Luxe Figma 04c-order-tracking-desktop.svg.

import type { Order, OrderStatus } from '@shokh/shared';
import { Check, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { formatAttributes, formatBdt } from '@/lib/format';

// --- Status Helpers ---

const TIMELINE_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'PENDING', label: 'Pending' },
  { status: 'CONFIRMED', label: 'Confirmed' },
  { status: 'SHIPPED', label: 'Shipped' },
  { status: 'DELIVERED', label: 'Delivered' },
];

function getStepIndex(status: OrderStatus): number {
  return TIMELINE_STEPS.findIndex((step) => step.status === status);
}

// --- Component ---

export function OrderTimeline({ order }: { order: Order }) {
  const isTerminalNegative =
    order.orderStatus === 'CANCELLED' || order.orderStatus === 'RETURNED';
  const activeStepIndex = getStepIndex(order.orderStatus);
  const placedAt = new Date(order.createdAt).toLocaleString('en-BD', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="rounded-xs border border-border-subtle bg-bg-card p-6 sm:p-8">
      {/* Status & Timestamp Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {isTerminalNegative ? (
          <span className="inline-flex items-center gap-1.5 rounded-xs bg-semantic-dangerBg px-3 py-1 text-[11px] font-semibold text-semantic-danger">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>{order.orderStatus}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xs bg-semantic-successBg px-3 py-1 text-[11px] font-semibold text-semantic-success">
            <Check className="h-3.5 w-3.5" />
            <span>{order.orderStatus}</span>
          </span>
        )}

        <span className="font-mono text-xs text-text-muted">
          PLACED {placedAt.toUpperCase()}
        </span>
      </div>

      <h2 className="mt-4 text-2xl font-medium text-text-primary">
        Order {order.orderNumber}
      </h2>
      <p className="mt-1 font-mono text-xs text-text-secondary">
        PAYMENT: CASH ON DELIVERY ({order.paymentMethod}) ·{' '}
        {order.shippingAddress.deliveryZone === 'INSIDE_DHAKA'
          ? 'EST. DELIVERY: 1–2 DAYS'
          : 'EST. DELIVERY: 2–4 DAYS'}
        {order.trackingCode ? ` · TRACKING: ${order.trackingCode}` : ''}
      </p>

      {/* 4-Step Progress Timeline */}
      {!isTerminalNegative && (
        <div className="my-8">
          <div className="grid grid-cols-4 gap-2">
            {TIMELINE_STEPS.map((step, idx) => {
              const isCompleted = idx < activeStepIndex;
              const isCurrent = idx === activeStepIndex;
              return (
                <div
                  key={step.status}
                  className="relative flex flex-col items-center"
                >
                  {idx > 0 && (
                    <div
                      className={`absolute right-1/2 top-3.5 h-0.5 w-full -translate-y-1/2 ${
                        idx <= activeStepIndex
                          ? 'bg-accent-gold'
                          : 'bg-border-subtle'
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                      isCurrent
                        ? 'border-accent-gold bg-accent-gold text-text-primary'
                        : isCompleted
                          ? 'border-bg-inverse bg-bg-inverse text-text-inverse'
                          : 'border-border-strong bg-bg-card text-text-muted'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </div>
                  <span
                    className={`mt-2 text-center text-xs ${
                      isCurrent
                        ? 'font-semibold text-text-primary'
                        : isCompleted
                          ? 'font-medium text-text-primary'
                          : 'text-text-muted'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Delivery Address & COD Total Card */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-xs border border-border-subtle bg-bg-surface p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[13px] font-medium text-text-primary">
            Delivery Address ({order.shippingAddress.district} ·{' '}
            {order.shippingAddress.deliveryZone === 'INSIDE_DHAKA'
              ? 'Inside Dhaka'
              : 'Outside Dhaka'}
            )
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            {order.customer.name} · {order.customer.phone}
          </p>
          <p className="mt-0.5 text-xs text-text-secondary">
            {order.shippingAddress.addressLine},{' '}
            {order.shippingAddress.division}
          </p>
        </div>

        <div className="sm:text-right">
          <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
            COD PAYABLE
          </p>
          <p className="mt-0.5 text-2xl font-semibold text-text-primary">
            {formatBdt(order.total)}
          </p>
          <p className="text-[11px] text-semantic-success">
            {order.deliveryFee === 0
              ? 'Free Shipping Applied'
              : `Includes ${formatBdt(order.deliveryFee)} delivery`}
          </p>
        </div>
      </div>

      {/* Order Items */}
      <div className="mt-7">
        <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-text-muted">
          ORDER ITEMS ({order.items.length})
        </p>
        <ul className="divide-y divide-border-subtle border-y border-border-subtle">
          {order.items.map((item) => {
            const attrText = formatAttributes(item.attributes);
            return (
              <li
                key={`${item.variantId}-${item.sku}`}
                className="flex items-center justify-between gap-4 py-3.5 text-sm"
              >
                <span className="font-medium text-text-primary">
                  {item.title} × {item.quantity}
                  {attrText ? (
                    <span className="font-normal text-text-secondary">
                      {' '}
                      ({attrText})
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 font-medium text-text-primary">
                  {formatBdt(item.unitPrice * item.quantity)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer Actions */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/shop"
          className="inline-flex h-11 items-center justify-center rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
        >
          Continue Shopping
        </Link>
        <p className="text-xs text-text-muted">Need help? support@sevenwear.live</p>
      </div>
    </div>
  );
}
