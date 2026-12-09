// Steadfast Courier booking & live status sync panel inside Admin OrderDetailModal.
// Hidden on print so COD packing slips stay clean and ink-friendly.

'use client';

import type { Order } from '@shokh/shared';
import { RefreshCw, Truck } from 'lucide-react';
import { useState } from 'react';
import { api, ApiError } from '@/lib/api';

// --- Props ---

interface OrderCourierPanelProps {
  order: Order;
  onOrderUpdated: (updated: Order) => Promise<void> | void;
}

// --- Component ---

export function OrderCourierPanel({
  order,
  onOrderUpdated,
}: OrderCourierPanelProps) {
  const [isBooking, setIsBooking] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const isBooked = Boolean(order.courier?.consignmentId);
  const canBook =
    !isBooked &&
    order.orderStatus !== 'CANCELLED' &&
    order.orderStatus !== 'RETURNED' &&
    order.orderStatus !== 'DELIVERED';

  const handleBookSteadfast = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsBooking(true);
    try {
      const res = await api.post<{ order: Order }>(
        `/admin/orders/${order.id}/courier/book`,
      );
      await onOrderUpdated(res.order);
      setSuccessMessage('Parcel booked with Steadfast Courier.');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Failed to book parcel with Steadfast.');
      }
    } finally {
      setIsBooking(false);
    }
  };

  const handleSyncStatus = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsSyncing(true);
    try {
      const res = await api.post<{ order: Order }>(
        `/admin/orders/${order.id}/courier/sync`,
      );
      await onOrderUpdated(res.order);
      setSuccessMessage(
        `Synced status: ${res.order.courier?.deliveryStatus ?? 'updated'}.`,
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Failed to sync Steadfast delivery status.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="mt-5 rounded-xs border border-border-subtle bg-bg-surface p-4 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-accent-gold" />
          <div>
            <p className="text-xs font-semibold text-text-primary">
              Steadfast Courier
            </p>
            <p className="text-[11px] text-text-secondary">
              {isBooked
                ? `Consignment #${order.courier?.consignmentId}`
                : 'Book COD parcel in 1 click and track live delivery status'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canBook && (
            <button
              type="button"
              disabled={isBooking}
              onClick={() => void handleBookSteadfast()}
              className="inline-flex h-8 items-center gap-1.5 rounded-xs bg-accent-primary px-3.5 text-xs font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:opacity-60"
            >
              <Truck className="h-3.5 w-3.5" />
              <span>{isBooking ? 'Booking...' : 'Send to Steadfast'}</span>
            </button>
          )}

          {isBooked && (
            <button
              type="button"
              disabled={isSyncing}
              onClick={() => void handleSyncStatus()}
              className="inline-flex h-8 items-center gap-1.5 rounded-xs border border-border-strong bg-bg-card px-3 text-xs font-medium text-text-primary hover:bg-bg-primary disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
              />
              <span>{isSyncing ? 'Syncing...' : 'Sync Status'}</span>
            </button>
          )}
        </div>
      </div>

      {isBooked && order.courier && (
        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-border-subtle pt-3 text-[11px] sm:grid-cols-3">
          <div>
            <span className="block text-text-muted">Tracking Code</span>
            <span className="font-mono font-semibold text-text-primary">
              {order.courier.trackingCode || order.trackingCode || '—'}
            </span>
          </div>
          <div>
            <span className="block text-text-muted">Steadfast Status</span>
            <span className="inline-block rounded-xs bg-bg-card px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-text-primary">
              {order.courier.deliveryStatus || 'in_review'}
            </span>
          </div>
          <div>
            <span className="block text-text-muted">Last Synced</span>
            <span className="font-mono text-text-secondary">
              {order.courier.lastSyncedAt
                ? new Date(order.courier.lastSyncedAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '—'}
            </span>
          </div>
        </div>
      )}

      {errorMessage && (
        <p className="mt-2.5 text-xs font-medium text-semantic-danger">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="mt-2.5 text-xs font-medium text-semantic-success">
          {successMessage}
        </p>
      )}
    </div>
  );
}
