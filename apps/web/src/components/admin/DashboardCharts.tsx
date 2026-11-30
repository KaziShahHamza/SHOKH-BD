// Admin Dashboard revenue trend SVG chart and category revenue breakdown bars.
// Extracted from AdminDashboardView to keep components modular and under 350 lines.

'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { formatBdt } from '@/lib/format';

// --- Props ---

interface DashboardChartsProps {
  granularity: 'day' | 'month';
  revenueSeries: Array<{ period: string; revenue: number; orders: number }>;
  categories: Array<{ category: string; orders: number; revenue: number }>;
}

// --- Component ---

export function DashboardCharts({
  granularity,
  revenueSeries,
  categories,
}: DashboardChartsProps) {
  const chartPoints = useMemo(() => {
    if (revenueSeries.length === 0) {
      return '';
    }
    const maxRev = Math.max(1, ...revenueSeries.map((p) => p.revenue));
    return revenueSeries
      .map((point, idx) => {
        const x =
          revenueSeries.length === 1
            ? 300
            : 20 + (idx / (revenueSeries.length - 1)) * 560;
        const y = 170 - (point.revenue / maxRev) * 140;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [revenueSeries]);

  return (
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

        {revenueSeries.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-xs text-text-muted">
            No revenue data in selected date range.
          </div>
        ) : (
          <div className="mt-4">
            <svg viewBox="0 0 600 190" className="h-48 w-full overflow-visible">
              <line x1="20" y1="30" x2="580" y2="30" stroke="#EEF0F3" />
              <line x1="20" y1="100" x2="580" y2="100" stroke="#EEF0F3" />
              <line x1="20" y1="170" x2="580" y2="170" stroke="#DCE0E6" />
              <motion.polyline
                key={chartPoints}
                points={chartPoints}
                fill="none"
                stroke="#C8A96B"
                strokeWidth="2.5"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-text-muted">
              <span>{revenueSeries[0]?.period}</span>
              <span>{revenueSeries[revenueSeries.length - 1]?.period}</span>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-xs border border-border-subtle bg-bg-card p-6 lg:col-span-5">
        <h2 className="text-base font-medium text-text-primary">
          Category Revenue Breakdown
        </h2>
        <div className="mt-5 space-y-4">
          {categories.length === 0 ? (
            <p className="text-xs text-text-muted">
              No category sales recorded in this range.
            </p>
          ) : (
            categories.map((cat) => {
              const maxCatRev = Math.max(
                1,
                ...categories.map((c) => c.revenue),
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
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full bg-accent-gold"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
