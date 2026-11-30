/**
 * Repository interface for Admin dashboard KPIs, revenue series, and low-stock alerts.
 * Keeps MongoDB aggregation pipelines isolated for future SQL GROUP BY migration.
 */

import type { ProductCategory, ProductVariant } from '@shokh/shared';

export type RevenueGranularity = 'day' | 'month';

export interface DashboardSummary {
  totalRevenue: number;
  totalOrders: number;
  deliveredOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
}

export interface RevenueSeriesPoint {
  period: string;
  revenue: number;
  orders: number;
}

export interface TopProductMetric {
  productId: string;
  title: string;
  unitsSold: number;
  revenue: number;
}

export interface CategoryBreakdownMetric {
  category: ProductCategory | string;
  orders: number;
  revenue: number;
}

export interface IAnalyticsRepository {
  getDashboardSummary(fromDate: Date, toDate: Date): Promise<DashboardSummary>;
  getRevenueSeries(
    fromDate: Date,
    toDate: Date,
    granularity: RevenueGranularity,
  ): Promise<RevenueSeriesPoint[]>;
  getTopProducts(
    fromDate: Date,
    toDate: Date,
    limit?: number,
  ): Promise<TopProductMetric[]>;
  getLowStockVariants(limit?: number): Promise<ProductVariant[]>;
  getCategoryBreakdown(
    fromDate: Date,
    toDate: Date,
  ): Promise<CategoryBreakdownMetric[]>;
}
