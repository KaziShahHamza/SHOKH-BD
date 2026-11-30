// Customer Order History page (/account/orders) inside AccountShell.
// Fetches GET /orders/my and links each order to its live tracking timeline.

'use client';

import type { Order } from '@shokh/shared';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AccountShell } from '@/components/account/AccountShell';
import { api } from '@/lib/api';
import { formatBdt } from '@/lib/format';

// --- Page ---

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get<{ items: Order[] }>('/orders/my?limit=20')
      .then((data) => {
        if (active) {
          setOrders(data.items ?? []);
        }
      })
      .catch(() => {
        if (active) {
          setOrders([]);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <AccountShell title="My Orders">
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xs bg-bg-surface"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xs border border-border-subtle bg-bg-card p-8 text-center">
          <p className="text-base font-medium text-text-primary">
            You haven&apos;t placed any orders yet
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Explore our collection and place your first Cash on Delivery order.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const placed = new Date(order.createdAt).toLocaleDateString(
              'en-BD',
              { day: '2-digit', month: 'short', year: 'numeric' },
            );
            const isNegative =
              order.orderStatus === 'CANCELLED' ||
              order.orderStatus === 'RETURNED';

            return (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-xs border border-border-subtle bg-bg-card p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-text-primary">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`rounded-xs px-2 py-0.5 text-[10px] font-semibold ${
                        isNegative
                          ? 'bg-semantic-dangerBg text-semantic-danger'
                          : 'bg-semantic-successBg text-semantic-success'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-text-secondary">
                    Placed {placed} · {order.items.length}{' '}
                    {order.items.length === 1 ? 'item' : 'items'} ·{' '}
                    {order.shippingAddress.district}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-text-muted">COD Total</p>
                    <p className="text-base font-semibold text-text-primary">
                      {formatBdt(order.total)}
                    </p>
                  </div>
                  <Link
                    href={`/order/${encodeURIComponent(order.orderNumber)}?phone=${encodeURIComponent(order.customer.phone)}`}
                    className="inline-flex h-9 items-center justify-center rounded-xs border border-border-strong bg-bg-primary px-4 text-xs font-medium text-text-primary hover:bg-bg-surface"
                  >
                    View Timeline →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AccountShell>
  );
}
