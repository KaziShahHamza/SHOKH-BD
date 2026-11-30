// Live order confirmation and tracking view for /order/[orderNumber].
// Loads from ?phone= query or sessionStorage, with phone verification fallback.

'use client';

import { trackOrderSchema, type Order } from '@shokh/shared';
import { CheckCircle2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { OrderTimeline } from './OrderTimeline';

// --- Component ---

export function OrderConfirmationView({
  orderNumber,
}: {
  orderNumber: string;
}) {
  const searchParams = useSearchParams();
  const initialPhone = searchParams.get('phone') ?? '';

  const [order, setOrder] = useState<Order | null>(null);
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchOrder = useCallback(
    async (phoneToUse: string) => {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const data = await api.post<{ order: Order }>('/orders/track', {
          orderNumber,
          phone: phoneToUse,
        });
        setOrder(data.order);
      } catch (error) {
        if (error instanceof ApiError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('Unable to load order details.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [orderNumber],
  );

  useEffect(() => {
    let cachedOrder: Order | null = null;
    try {
      const raw = window.sessionStorage.getItem(
        `shokh_last_order_${orderNumber}`,
      );
      if (raw) {
        cachedOrder = JSON.parse(raw) as Order;
      }
    } catch {
      cachedOrder = null;
    }

    if (cachedOrder) {
      setOrder(cachedOrder);
      setIsLoading(false);
      if (initialPhone) {
        void fetchOrder(initialPhone);
      }
      return;
    }

    if (initialPhone) {
      void fetchOrder(initialPhone);
    } else {
      setIsLoading(false);
    }
  }, [orderNumber, initialPhone, fetchOrder]);

  const handleVerifySubmit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = trackOrderSchema.safeParse({
      orderNumber,
      phone: phoneInput.trim(),
    });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ??
          'Please enter a valid 11-digit BD phone number.',
      );
      return;
    }
    await fetchOrder(parsed.data.phone);
  };

  if (isLoading && !order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <div className="h-96 animate-pulse rounded-xs bg-bg-surface" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="rounded-xs border border-border-subtle bg-bg-card p-6 sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
            VERIFY ORDER ACCESS
          </p>
          <h1 className="mt-2 text-xl font-medium text-text-primary">
            Order {orderNumber}
          </h1>
          <p className="mt-1.5 text-xs text-text-secondary">
            Enter the Bangladesh phone number used at checkout to view this
            order&apos;s live status.
          </p>

          <form onSubmit={handleVerifySubmit} className="mt-5 space-y-4">
            <input
              type="tel"
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="01712345678"
              aria-label="Bangladesh phone number"
              className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 font-mono text-sm text-text-primary focus:border-border-focus focus:outline-none"
            />

            {errorMessage && (
              <p className="text-xs font-medium text-semantic-danger">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex h-11 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse hover:bg-accent-primaryHover"
            >
              {isLoading ? 'Verifying...' : 'View Order Status →'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      {initialPhone && (
        <div className="mb-6 flex items-center gap-3 rounded-xs border border-[#BBF7D0] bg-semantic-successBg px-5 py-4 text-sm text-semantic-success">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-medium">
              Thank you! Your Cash on Delivery order is confirmed.
            </p>
            <p className="text-xs opacity-90">
              Save your Order ID ({order.orderNumber}) to track your parcel
              anytime.
            </p>
          </div>
        </div>
      )}

      <OrderTimeline order={order} />
    </div>
  );
}
