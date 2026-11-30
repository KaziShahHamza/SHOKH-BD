// Admin Order Detail, Status Update & Printable COD Slip modal.
// Extracted from AdminOrdersView to keep component files modular and under 350 lines.

'use client';

import { ORDER_STATUSES, type Order, type OrderStatus } from '@shokh/shared';
import { motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatAttributes, formatBdt } from '@/lib/format';

// --- Props ---

interface OrderDetailModalProps {
  order: Order;
  onClose: () => void;
  onOrderUpdated: (updated: Order) => Promise<void> | void;
}

// --- Component ---

export function OrderDetailModal({
  order,
  onClose,
  onOrderUpdated,
}: OrderDetailModalProps) {
  const [nextStatus, setNextStatus] = useState<OrderStatus>(order.orderStatus);
  const [trackingCode, setTrackingCode] = useState(order.trackingCode ?? '');
  const [note, setNote] = useState('');
  const [updateError, setUpdateError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateStatus = async (event: FormEvent) => {
    event.preventDefault();
    setUpdateError('');
    setIsUpdating(true);
    try {
      const res = await api.patch<{ order: Order }>(
        `/admin/orders/${order.id}/status`,
        {
          orderStatus: nextStatus,
          trackingCode: trackingCode.trim() || undefined,
          note: note.trim() || undefined,
        },
      );
      await onOrderUpdated(res.order);
    } catch (error) {
      if (error instanceof ApiError) {
        setUpdateError(error.message);
      } else {
        setUpdateError('Failed to update order status.');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg-inverse/40 p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xs border border-border-subtle bg-bg-card p-6 shadow-drawer"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              COD PACKING &amp; STATUS SLIP
            </p>
            <h2 className="mt-1 font-mono text-xl font-semibold text-text-primary">
              {order.orderNumber}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-8 items-center gap-1.5 rounded-xs border border-border-strong px-3 text-xs font-medium text-text-primary hover:bg-bg-surface"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print COD Slip</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order modal"
              className="flex h-8 w-8 items-center justify-center rounded-xs text-text-secondary hover:bg-bg-surface"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Customer & Address */}
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-xs border border-border-subtle bg-bg-surface p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold text-text-primary">
              {order.customer.name}
            </p>
            <p className="mt-0.5 font-mono text-text-secondary">
              {order.customer.phone}
            </p>
            <p className="mt-1 text-text-secondary">
              {order.shippingAddress.addressLine},{' '}
              {order.shippingAddress.district}, {order.shippingAddress.division}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-text-muted">COD PAYABLE</p>
            <p className="mt-0.5 text-xl font-semibold text-text-primary">
              {formatBdt(order.total)}
            </p>
            <p className="text-[11px] text-text-secondary">
              Payment Status: {order.paymentStatus}
            </p>
          </div>
        </div>

        {/* Items */}
        <ul className="mt-4 divide-y divide-border-subtle border-y border-border-subtle text-xs">
          {order.items.map((item) => (
            <li
              key={`${item.variantId}-${item.sku}`}
              className="flex items-center justify-between py-2.5"
            >
              <span>
                <span className="font-medium text-text-primary">
                  {item.title}
                </span>{' '}
                × {item.quantity}{' '}
                <span className="text-text-muted">
                  ({formatAttributes(item.attributes) || item.sku})
                </span>
              </span>
              <span className="font-medium text-text-primary">
                {formatBdt(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        {/* Status Update Form */}
        <form onSubmit={handleUpdateStatus} className="mt-5 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Order Status
              </label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                className="h-9 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Courier Tracking Code (Optional)
              </label>
              <input
                type="text"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                placeholder="STEADFAST-12345"
                className="h-9 w-full rounded-xs border border-border-strong bg-bg-card px-3 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Status Note (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Confirmed by phone / Dispatched via Steadfast"
              className="h-9 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
            />
          </div>

          {updateError && (
            <p className="text-xs font-medium text-semantic-danger">
              {updateError}
            </p>
          )}

          <button
            type="submit"
            disabled={isUpdating}
            className="h-10 rounded-xs bg-accent-primary px-5 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover disabled:opacity-60"
          >
            {isUpdating ? 'Updating...' : 'Update Order Status'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}
