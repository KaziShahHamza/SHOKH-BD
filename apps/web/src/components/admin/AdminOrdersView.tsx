// Admin COD Order Manager (/admin/orders) with status pipeline and printable COD slip.
// Connects to GET /api/admin/orders and PATCH /api/admin/orders/:id/status.

'use client';

import { ORDER_STATUSES, type Order } from '@shokh/shared';
import { Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatBdt } from '@/lib/format';
import { OrderDetailModal } from './OrderDetailModal';

// --- Types ---

interface AdminOrderListResponse {
  items: Order[];
  total: number;
  page: number;
  limit: number;
}

// --- Component ---

export function AdminOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ limit: '40' });
      if (search.trim()) {
        params.set('search', search.trim());
      }
      if (statusFilter) {
        params.set('orderStatus', statusFilter);
      }
      const data = await api.get<AdminOrderListResponse>(
        `/admin/orders?${params.toString()}`,
      );
      setOrders(data.items ?? []);
      setTotal(data.total ?? 0);
    } catch {
      setOrders([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const openOrderPanel = (order: Order) => {
    setSelectedOrder(order);
  };

  return (
    <div className="space-y-6">
      <div className={selectedOrder ? 'space-y-6 print:hidden' : 'space-y-6'}>
      <div>
        <h1 className="text-2xl font-medium tracking-[-0.4px] text-text-primary">
          Orders (COD Pipeline)
        </h1>
        <p className="mt-0.5 font-mono text-xs text-text-muted">
          {total} TOTAL ORDERS
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xs border border-border-subtle bg-bg-card p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, customer name, or BD phone..."
            className="h-9 w-full rounded-xs border border-border-strong bg-bg-primary pl-8 pr-3 text-xs focus:border-border-focus focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by order status"
          className="h-9 rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-xs border border-border-subtle bg-bg-card">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-text-muted">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-xs text-text-secondary">
            No orders match your filter.
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border-subtle bg-bg-surface text-[10px] font-medium uppercase tracking-wider text-text-secondary">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">District</th>
                <th className="px-4 py-3">COD Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-bg-primary/60">
                  <td className="px-4 py-3">
                    <p className="font-mono font-semibold text-text-primary">
                      {order.orderNumber}
                    </p>
                    {(order.courier?.trackingCode || order.trackingCode) && (
                      <p className="mt-0.5 font-mono text-[10px] text-accent-gold">
                        {order.courier?.provider ?? 'TRACK'}:{' '}
                        {order.courier?.trackingCode || order.trackingCode}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-text-primary">
                      {order.customer.name}
                    </p>
                    <p className="font-mono text-[10px] text-text-muted">
                      {order.customer.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {order.shippingAddress.district}
                  </td>
                  <td className="px-4 py-3 font-semibold text-text-primary">
                    {formatBdt(order.total)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-xs px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        order.orderStatus === 'DELIVERED'
                          ? 'bg-semantic-successBg text-semantic-success'
                          : order.orderStatus === 'CANCELLED' ||
                              order.orderStatus === 'RETURNED'
                            ? 'bg-semantic-dangerBg text-semantic-danger'
                            : 'bg-semantic-infoBg text-semantic-info'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openOrderPanel(order)}
                      className="rounded-xs border border-border-strong bg-bg-card px-3 py-1 text-[11px] font-medium text-text-primary hover:bg-bg-surface"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      </div>

      {/* Order Detail & Printable COD Slip Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onOrderUpdated={async (updated) => {
            setSelectedOrder(updated);
            await loadOrders();
          }}
          onOrderDeleted={async () => {
            setSelectedOrder(null);
            await loadOrders();
          }}
        />
      )}
    </div>
  );
}
