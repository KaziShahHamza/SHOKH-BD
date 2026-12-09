// Clean printable SEVEN WEAR COD Packing Slip & Invoice view for admin orders.
// Used inside OrderDetailModal; interactive buttons are hidden automatically on print.

'use client';

import type { Order } from '@shokh/shared';
import { formatAttributes, formatBdt } from '@/lib/format';

// --- Props ---

interface CodPackingSlipProps {
  order: Order;
}

// --- Component ---

export function CodPackingSlip({ order }: CodPackingSlipProps) {
  const orderDate = new Date(order.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="space-y-4">
      {/* Ship To & COD Summary */}
      <div className="grid grid-cols-1 gap-4 rounded-xs border border-border-subtle bg-bg-surface p-4 text-xs sm:grid-cols-2 print:grid-cols-2 print:bg-white">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            SHIP TO
          </p>
          <p className="mt-1 text-sm font-semibold text-text-primary">
            {order.customer.name}
          </p>
          <p className="mt-0.5 font-mono font-medium text-text-primary">
            {order.customer.phone}
          </p>
          <p className="mt-1 leading-relaxed text-text-secondary">
            {order.shippingAddress.addressLine},{' '}
            {order.shippingAddress.district}, {order.shippingAddress.division}
          </p>
          {order.shippingAddress.note && (
            <p className="mt-1 text-[11px] italic text-text-secondary">
              Note: {order.shippingAddress.note}
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between sm:items-end sm:text-right print:items-end print:text-right">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
              CASH ON DELIVERY PAYABLE
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-text-primary">
              {formatBdt(order.total)}
            </p>
          </div>
          <div className="mt-2 space-y-0.5 text-[11px] text-text-secondary">
            <p>
              Date: <span className="font-mono text-text-primary">{orderDate}</span>
            </p>
            <p>
              Zone:{' '}
              <span className="font-medium text-text-primary">
                {order.shippingAddress.deliveryZone === 'INSIDE_DHAKA'
                  ? 'Inside Dhaka'
                  : 'Outside Dhaka'}
              </span>
            </p>
            <p>
              Payment:{' '}
              <span className="font-mono font-medium text-text-primary">
                {order.paymentMethod} · {order.paymentStatus}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Itemized Table */}
      <div className="overflow-hidden rounded-xs border border-border-subtle">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border-subtle bg-bg-surface text-[10px] font-semibold uppercase tracking-wider text-text-secondary print:bg-white">
              <th className="px-3 py-2">Item</th>
              <th className="px-3 py-2 text-center">Qty</th>
              <th className="px-3 py-2 text-right">Unit</th>
              <th className="px-3 py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {order.items.map((item) => (
              <tr key={`${item.variantId}-${item.sku}`}>
                <td className="px-3 py-2.5">
                  <p className="font-medium text-text-primary">{item.title}</p>
                  <p className="font-mono text-[10px] text-text-muted">
                    {formatAttributes(item.attributes) || item.sku}
                  </p>
                </td>
                <td className="px-3 py-2.5 text-center font-mono text-text-primary">
                  {item.quantity}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-text-secondary">
                  {formatBdt(item.unitPrice)}
                </td>
                <td className="px-3 py-2.5 text-right font-mono font-semibold text-text-primary">
                  {formatBdt(item.unitPrice * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals Breakdown */}
      <div className="ml-auto max-w-xs space-y-1.5 text-xs">
        <div className="flex justify-between text-text-secondary">
          <span>Subtotal</span>
          <span className="font-mono">{formatBdt(order.subtotal)}</span>
        </div>
        <div className="flex justify-between text-text-secondary">
          <span>Delivery Fee</span>
          <span className="font-mono">
            {order.deliveryFee === 0 ? 'FREE' : formatBdt(order.deliveryFee)}
          </span>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-semantic-success">
            <span>Discount</span>
            <span className="font-mono">-{formatBdt(order.discount)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-border-strong pt-1.5 text-sm font-semibold text-text-primary">
          <span>COD Total</span>
          <span className="font-mono">{formatBdt(order.total)}</span>
        </div>
      </div>

      {/* Print-Only Courier Footer */}
      <div className="mt-8 hidden items-end justify-between border-t border-dashed border-border-strong pt-4 text-[11px] text-text-secondary print:flex">
        <div>
          <p className="font-semibold text-text-primary">
            SEVEN WEAR Bangladesh
          </p>
          <p>https://sevenwear.live · Thank you for your order.</p>
        </div>
        <div className="text-right">
          <p className="mb-4 text-[10px] uppercase tracking-wider text-text-muted">
            Receiver Signature
          </p>
          <div className="w-40 border-b border-text-primary" />
        </div>
      </div>
    </div>
  );
}
