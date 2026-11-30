// Admin COD Order Manager (/admin/orders) with status pipeline and printable COD slip.
// Connects to GET /api/admin/orders and PATCH /api/admin/orders/:id/status.

'use client';

import { ORDER_STATUSES, type Order, type OrderStatus } from '@shokh/shared';
import { Printer, Search, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatAttributes, formatBdt } from '@/lib/format';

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
  const [nextStatus, setNextStatus] = useState<OrderStatus>('PENDING');
  const [trackingCode, setTrackingCode] = useState('');
  const [note, setNote] = useState('');
  const [updateError, setUpdateError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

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
    setNextStatus(order.orderStatus);
    setTrackingCode(order.trackingCode ?? '');
    setNote('');
    setUpdateError('');
  };

  const handleUpdateStatus = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedOrder) {
      return;
    }
    setUpdateError('');
    setIsUpdating(true);
    try {
      const res = await api.patch<{ order: Order }>(
        `/admin/orders/${selectedOrder.id}/status`,
        {
          orderStatus: nextStatus,
          trackingCode: trackingCode.trim() || undefined,
          note: note.trim() || undefined,
        },
      );
      setSelectedOrder(res.order);
      await loadOrders();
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
    <div className="space-y-6">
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
                  <td className="px-4 py-3 font-mono font-semibold text-text-primary">
                    {order.orderNumber}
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

      {/* Order Detail & Printable COD Slip Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-inverse/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xs border border-border-subtle bg-bg-card p-6 shadow-drawer">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                  COD PACKING &amp; STATUS SLIP
                </p>
                <h2 className="mt-1 font-mono text-xl font-semibold text-text-primary">
                  {selectedOrder.orderNumber}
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
                  onClick={() => setSelectedOrder(null)}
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
                  {selectedOrder.customer.name}
                </p>
                <p className="mt-0.5 font-mono text-text-secondary">
                  {selectedOrder.customer.phone}
                </p>
                <p className="mt-1 text-text-secondary">
                  {selectedOrder.shippingAddress.addressLine},{' '}
                  {selectedOrder.shippingAddress.district},{' '}
                  {selectedOrder.shippingAddress.division}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-text-muted">COD PAYABLE</p>
                <p className="mt-0.5 text-xl font-semibold text-text-primary">
                  {formatBdt(selectedOrder.total)}
                </p>
                <p className="text-[11px] text-text-secondary">
                  Payment Status: {selectedOrder.paymentStatus}
                </p>
              </div>
            </div>

            {/* Items */}
            <ul className="mt-4 divide-y divide-border-subtle border-y border-border-subtle text-xs">
              {selectedOrder.items.map((item) => (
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
                    onChange={(e) =>
                      setNextStatus(e.target.value as OrderStatus)
                    }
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
          </div>
        </div>
      )}
    </div>
  );
}
