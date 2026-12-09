// Admin Order Detail, Status Update, Printable COD Slip, and Test-Order Delete modal.
// Hides interactive controls on print so window.print() outputs a clean SEVEN WEAR slip.

'use client';

import { ORDER_STATUSES, type Order, type OrderStatus } from '@shokh/shared';
import { motion } from 'framer-motion';
import { Printer, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { CodPackingSlip } from './CodPackingSlip';
import { OrderCourierPanel } from './OrderCourierPanel';

// --- Props ---

interface OrderDetailModalProps {
  order: Order;
  onClose: () => void;
  onOrderUpdated: (updated: Order) => Promise<void> | void;
  onOrderDeleted: () => Promise<void> | void;
}

// --- Component ---

export function OrderDetailModal({
  order,
  onClose,
  onOrderUpdated,
  onOrderDeleted,
}: OrderDetailModalProps) {
  const [nextStatus, setNextStatus] = useState<OrderStatus>(order.orderStatus);
  const [trackingCode, setTrackingCode] = useState(order.trackingCode ?? '');
  const [note, setNote] = useState('');
  const [updateError, setUpdateError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleDeleteOrder = async () => {
    if (deleteConfirmInput.trim() !== order.orderNumber) {
      return;
    }
    setDeleteError('');
    setIsDeleting(true);
    try {
      await api.delete(`/admin/orders/${order.id}`);
      await onOrderDeleted();
    } catch (error) {
      if (error instanceof ApiError) {
        setDeleteError(error.message);
      } else {
        setDeleteError('Failed to delete order.');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg-inverse/40 p-4 print:static print:inset-auto print:block print:bg-white print:p-0"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xs border border-border-subtle bg-bg-card p-6 shadow-drawer print:max-h-none print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:p-0 print:shadow-none"
      >
        {/* Slip Brand Header */}
        <div className="mb-4 flex items-start justify-between gap-4 border-b-2 border-text-primary pb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-semibold tracking-[2px] text-text-primary">
                SEVEN WEAR
              </span>
              <span className="rounded-xs bg-bg-inverse px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-accent-gold">
                COD PACKING SLIP
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-text-secondary">
              Order{' '}
              <strong className="text-text-primary">{order.orderNumber}</strong>
              {order.trackingCode ? ` · Tracking: ${order.trackingCode}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 print:hidden">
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

        {/* Printable COD Slip Body */}
        <CodPackingSlip order={order} />

        {/* Steadfast Courier Booking & Live Sync (Hidden on Print) */}
        <OrderCourierPanel
          order={order}
          onOrderUpdated={async (updated) => {
            setNextStatus(updated.orderStatus);
            setTrackingCode(updated.trackingCode ?? '');
            await onOrderUpdated(updated);
          }}
        />

        {/* Interactive Status Update Form (Hidden on Print) */}
        <form
          onSubmit={handleUpdateStatus}
          className="mt-6 space-y-3 border-t border-border-subtle pt-5 print:hidden"
        >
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

        {/* Danger Zone: Guarded Delete for Test Orders (Hidden on Print) */}
        <div className="mt-6 border-t border-border-subtle pt-4 print:hidden">
          {!showDeleteConfirm ? (
            <div className="flex items-center justify-between gap-4">
              <p className="text-[11px] text-text-muted">
                Need to remove a test order? Permanently delete it here.
              </p>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xs border border-semantic-danger/40 px-3 text-xs font-medium text-semantic-danger transition-colors hover:bg-semantic-dangerBg"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Order</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-xs border border-semantic-danger/30 bg-semantic-dangerBg p-3.5">
              <p className="text-xs font-medium text-semantic-danger">
                Type{' '}
                <span className="font-mono font-bold">{order.orderNumber}</span>{' '}
                to permanently delete this order. This cannot be undone.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={deleteConfirmInput}
                  onChange={(e) => setDeleteConfirmInput(e.target.value)}
                  placeholder={order.orderNumber}
                  className="h-9 flex-1 rounded-xs border border-semantic-danger/40 bg-bg-card px-3 font-mono text-xs text-text-primary focus:outline-none"
                />
                <button
                  type="button"
                  disabled={
                    isDeleting ||
                    deleteConfirmInput.trim() !== order.orderNumber
                  }
                  onClick={() => void handleDeleteOrder()}
                  className="h-9 rounded-xs bg-semantic-danger px-4 text-xs font-medium text-white transition-opacity disabled:opacity-40"
                >
                  {isDeleting ? 'Deleting...' : 'Permanently Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmInput('');
                    setDeleteError('');
                  }}
                  className="h-9 rounded-xs border border-border-strong bg-bg-card px-3 text-xs text-text-secondary hover:text-text-primary"
                >
                  Cancel
                </button>
              </div>
              {deleteError && (
                <p className="text-xs font-medium text-semantic-danger">
                  {deleteError}
                </p>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
