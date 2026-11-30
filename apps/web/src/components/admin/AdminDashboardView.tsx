// Admin Dashboard Overview (/admin) with KPIs, revenue chart, top products, and quick restock.
// Fetches GET /api/admin/analytics and posts quick restocks to /api/admin/variants/:id/stock.

'use client';

import type { ProductVariant } from '@shokh/shared';
import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { formatAttributes, formatBdt } from '@/lib/format';

// --- Types ---

interface AnalyticsResponse {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    deliveredOrders: number;
    pendingOrders: number;
    cancelledOrders: number;
    averageOrderValue: number;
  };
  revenueSeries: Array<{ period: string; revenue: number; orders: number }>;
  topProducts: Array<{
    productId: string;
    title: string;
    unitsSold: number;
    revenue: number;
  }>;
  lowStockVariants: ProductVariant[];
  categories: Array<{ category: string; orders: number; revenue: number }>;
}

type DateRangeDays = 7 | 30 | 90;

// --- Component ---

export function AdminDashboardView() {
  const [days, setDays] = useState<DateRangeDays>(30);
  const [granularity, setGranularity] = useState<'day' | 'month'>('day');
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [restockingId, setRestockingId] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    try {
      const toDate = new Date();
      const fromDate = new Date(toDate.getTime() - days * 24 * 60 * 60 * 1000);
      const params = new URLSearchParams({
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString(),
        granularity,
      });
      const res = await api.get<AnalyticsResponse>(
        `/admin/analytics?${params.toString()}`,
      );
      setData(res);
    } catch {
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [days, granularity]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const handleQuickRestock = async (variantId: string) => {
    setRestockingId(variantId);
    try {
      await api.post(`/admin/variants/${variantId}/stock`, {
        delta: 10,
        reason: 'ADMIN_RESTOCK',
      });
      await loadAnalytics();
    } catch {
      // Keep UI responsive if request fails.
    } finally {
      setRestockingId(null);
    }
  };

  const chartPoints = useMemo(() => {
    const series = data?.revenueSeries ?? [];
    if (series.length === 0) {
      return '';
    }
    const maxRev = Math.max(1, ...series.map((p) => p.revenue));
    return series
      .map((point, idx) => {
        const x =
          series.length === 1 ? 300 : 20 + (idx / (series.length - 1)) * 560;
        const y = 170 - (point.revenue / maxRev) * 140;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [data?.revenueSeries]);

  const summary = data?.summary;
  const totalOrders = Math.max(1, summary?.totalOrders ?? 0);

  return (
    <div className="space-y-6">
      {/* Header & Date Range Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.4px] text-text-primary">
            Dashboard Overview
          </h1>
          <p className="mt-0.5 text-xs text-text-secondary">
            Live COD sales, order pipeline, and low-stock alerts.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value) as DateRangeDays)}
            aria-label="Date range"
            className="h-9 rounded-xs border border-border-strong bg-bg-card px-3 text-xs text-text-primary focus:border-border-focus focus:outline-none"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>

          <select
            value={granularity}
            onChange={(e) => setGranularity(e.target.value as 'day' | 'month')}
            aria-label="Granularity"
            className="h-9 rounded-xs border border-border-strong bg-bg-card px-3 text-xs text-text-primary focus:border-border-focus focus:outline-none"
          >
            <option value="day">Daily</option>
            <option value="month">Monthly</option>
          </select>

          <button
            type="button"
            onClick={() => void loadAnalytics()}
            aria-label="Refresh analytics"
            className="flex h-9 w-9 items-center justify-center rounded-xs border border-border-strong bg-bg-card text-text-primary hover:bg-bg-surface"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xs border border-border-subtle bg-bg-card p-5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            TOTAL INCOME (BDT)
          </p>
          <p className="mt-2 text-2xl font-semibold text-text-primary">
            {formatBdt(summary?.totalRevenue ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-text-secondary">
            Last {days} days
          </p>
        </div>

        <div className="rounded-xs border border-border-subtle bg-bg-card p-5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            TOTAL SALES
          </p>
          <p className="mt-2 text-2xl font-semibold text-text-primary">
            {summary?.totalOrders ?? 0} Orders
          </p>
          <p className="mt-1 text-[11px] text-text-secondary">
            Avg: {formatBdt(summary?.averageOrderValue ?? 0)}
          </p>
        </div>

        <div className="rounded-xs border border-border-subtle bg-bg-card p-5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            DELIVERED
          </p>
          <p className="mt-2 text-2xl font-semibold text-semantic-success">
            {summary?.deliveredOrders ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-semantic-success">
            {Math.round(((summary?.deliveredOrders ?? 0) / totalOrders) * 100)}%
            completion
          </p>
        </div>

        <div className="rounded-xs border border-border-subtle bg-bg-card p-5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            PENDING
          </p>
          <p className="mt-2 text-2xl font-semibold text-semantic-info">
            {summary?.pendingOrders ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-text-secondary">
            Awaiting confirmation
          </p>
        </div>

        <div className="rounded-xs border border-border-subtle bg-bg-card p-5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            CANCELLED
          </p>
          <p className="mt-2 text-2xl font-semibold text-semantic-danger">
            {summary?.cancelledOrders ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-text-muted">
            {Math.round(((summary?.cancelledOrders ?? 0) / totalOrders) * 100)}%
            cancel rate
          </p>
        </div>
      </div>

      {/* Row 1: Revenue Trend & Status/Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xs border border-border-subtle bg-bg-card p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-text-primary">
              Income &amp; Sales Trend (BDT)
            </h2>
            <span className="font-mono text-[11px] uppercase text-text-muted">
              {granularity === 'day' ? 'DAILY REVENUE' : 'MONTHLY REVENUE'}
            </span>
          </div>

          {!data?.revenueSeries || data.revenueSeries.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-xs text-text-muted">
              No revenue data in selected date range.
            </div>
          ) : (
            <div className="mt-4">
              <svg
                viewBox="0 0 600 190"
                className="h-48 w-full overflow-visible"
              >
                <line x1="20" y1="30" x2="580" y2="30" stroke="#EEF0F3" />
                <line x1="20" y1="100" x2="580" y2="100" stroke="#EEF0F3" />
                <line x1="20" y1="170" x2="580" y2="170" stroke="#DCE0E6" />
                <polyline
                  points={chartPoints}
                  fill="none"
                  stroke="#C8A96B"
                  strokeWidth="2.5"
                />
              </svg>
              <div className="mt-2 flex justify-between font-mono text-[10px] text-text-muted">
                <span>{data.revenueSeries[0]?.period}</span>
                <span>
                  {data.revenueSeries[data.revenueSeries.length - 1]?.period}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xs border border-border-subtle bg-bg-card p-6 lg:col-span-5">
          <h2 className="text-base font-medium text-text-primary">
            Category Revenue Breakdown
          </h2>
          <div className="mt-5 space-y-4">
            {!data?.categories || data.categories.length === 0 ? (
              <p className="text-xs text-text-muted">
                No category sales recorded in this range.
              </p>
            ) : (
              data.categories.map((cat) => {
                const maxCatRev = Math.max(
                  1,
                  ...data.categories.map((c) => c.revenue),
                );
                const pct = Math.round((cat.revenue / maxCatRev) * 100);
                return (
                  <div key={cat.category}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium uppercase text-text-primary">
                        {cat.category} ({cat.orders})
                      </span>
                      <span className="font-mono text-text-secondary">
                        {formatBdt(cat.revenue)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-xs bg-bg-surface">
                      <div
                        className="h-full bg-accent-gold"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Top 5 Products & Low-Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xs border border-border-subtle bg-bg-card p-6 lg:col-span-6">
          <h2 className="text-base font-medium text-text-primary">
            Top Best-Selling Products
          </h2>
          <div className="mt-4 divide-y divide-border-subtle">
            {!data?.topProducts || data.topProducts.length === 0 ? (
              <p className="py-6 text-xs text-text-muted">
                No product sales recorded yet.
              </p>
            ) : (
              data.topProducts.slice(0, 5).map((item, idx) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="min-w-0 pr-4">
                    <span className="mr-2 font-mono text-xs text-text-muted">
                      0{idx + 1}
                    </span>
                    <span className="truncate font-medium text-text-primary">
                      {item.title}
                    </span>
                    <p className="text-xs text-text-secondary">
                      {item.unitsSold} units sold
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-semibold text-text-primary">
                    {formatBdt(item.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xs border border-border-subtle bg-bg-card p-6 lg:col-span-6">
          <h2 className="text-base font-medium text-text-primary">
            Low-Stock Alerts
          </h2>
          <div className="mt-4 divide-y divide-border-subtle">
            {!data?.lowStockVariants || data.lowStockVariants.length === 0 ? (
              <p className="py-6 text-xs text-semantic-success">
                All active variants are above low-stock thresholds.
              </p>
            ) : (
              data.lowStockVariants.map((variant) => (
                <div
                  key={variant.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-text-primary">
                      {variant.sku}
                    </p>
                    <p className="truncate text-xs text-text-secondary">
                      {formatAttributes(variant.attributes) || 'Default'} ·{' '}
                      <span className="font-semibold text-semantic-warning">
                        {variant.stock} left
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={restockingId === variant.id}
                    onClick={() => void handleQuickRestock(variant.id)}
                    className="shrink-0 rounded-xs border border-border-strong bg-bg-primary px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-accent-gold hover:bg-bg-surface disabled:opacity-50"
                  >
                    {restockingId === variant.id ? 'Adding...' : '+10 Restock'}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
