// Guest and customer order lookup form (/track-order).
// Validates orderNumber + BD phone and renders live OrderTimeline results.

'use client';

import { trackOrderSchema, type Order } from '@shokh/shared';
import { useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { OrderTimeline } from './OrderTimeline';

// --- Component ---

export function TrackOrderView() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');

    const parsed = trackOrderSchema.safeParse({
      orderNumber: orderNumber.trim(),
      phone: phone.trim(),
    });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ??
          'Please enter a valid order number and 11-digit BD phone.',
      );
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.post<{ order: Order }>(
        '/orders/track',
        parsed.data,
      );
      setOrder(data.order);
    } catch (error) {
      setOrder(null);
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage(
          'Unable to find that order. Please check your details.',
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="rounded-xs border border-border-subtle bg-bg-card p-6 sm:p-8">
        <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
          GUEST &amp; CUSTOMER TRACKING
        </p>
        <h1 className="mt-2 text-2xl font-medium tracking-[-0.4px] text-text-primary sm:text-[26px]">
          Track Your Order
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Enter your SEVEN WEAR Order ID and the Bangladesh phone number used at
          checkout.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label
              htmlFor="track-order-number"
              className="mb-1.5 block text-xs font-medium text-text-secondary"
            >
              Order Number *
            </label>
            <input
              id="track-order-number"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="SHK-2026-00412"
              className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 font-mono text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="track-order-phone"
              className="mb-1.5 block text-xs font-medium text-text-secondary"
            >
              BD Phone Number *
            </label>
            <input
              id="track-order-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01712345678"
              className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 font-mono text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={isLoading}
              className="flex h-11 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:opacity-60"
            >
              {isLoading ? 'Checking...' : 'Track Order →'}
            </button>
          </div>
        </form>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-xs border border-semantic-danger/30 bg-semantic-dangerBg px-4 py-2.5 text-xs font-medium text-semantic-danger"
          >
            {errorMessage}
          </div>
        )}
      </div>

      {order && (
        <div className="mt-8">
          <OrderTimeline order={order} />
        </div>
      )}
    </div>
  );
}
