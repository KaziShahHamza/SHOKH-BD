// Admin analytics, store settings, and COD phone risk-flagging service.
// Enforces Repository Pattern via IAnalyticsRepository and IOrderRepository.

import type {
  PhoneFlag,
  StoreSettings,
  UpdateStoreSettingsInput,
} from '@shokh/shared';
import {
  analyticsRepository,
  type IAnalyticsRepository,
  type IOrderRepository,
  orderRepository,
  type RevenueGranularity,
} from '../repositories';

export interface PublicStoreSettings {
  insideDhakaFee: number;
  outsideDhakaFee: number;
  freeShippingThreshold: number | null;
  announcementText: string;
}

// Service handling admin KPIs, storefront settings, and COD risk flags.
export class AdminService {
  constructor(
    private readonly analytics: IAnalyticsRepository = analyticsRepository,
    private readonly orders: IOrderRepository = orderRepository,
  ) {}

  // --- Analytics Dashboard ---

  async getAnalyticsDashboard(
    fromDate: Date,
    toDate: Date,
    granularity: RevenueGranularity = 'day',
  ) {
    const [summary, revenueSeries, topProducts, lowStockVariants, categories] =
      await Promise.all([
        this.analytics.getDashboardSummary(fromDate, toDate),
        this.analytics.getRevenueSeries(fromDate, toDate, granularity),
        this.analytics.getTopProducts(fromDate, toDate, 10),
        this.analytics.getLowStockVariants(20),
        this.analytics.getCategoryBreakdown(fromDate, toDate),
      ]);

    return {
      range: {
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString(),
        granularity,
      },
      summary,
      revenueSeries,
      topProducts,
      lowStockVariants,
      categories,
    };
  }

  // --- Store Settings ---

  async getPublicSettings(): Promise<PublicStoreSettings> {
    const settings = await this.orders.getStoreSettings();
    return {
      insideDhakaFee: settings.insideDhakaFee,
      outsideDhakaFee: settings.outsideDhakaFee,
      freeShippingThreshold: settings.freeShippingThreshold,
      announcementText: settings.announcementText,
    };
  }

  async getAdminSettings(): Promise<StoreSettings> {
    return this.orders.getStoreSettings();
  }

  async updateAdminSettings(
    patch: UpdateStoreSettingsInput,
  ): Promise<StoreSettings> {
    return this.orders.upsertStoreSettings(patch);
  }

  // --- Customer COD Risk Flags ---

  async listPhoneFlags(): Promise<PhoneFlag[]> {
    return this.orders.listPhoneFlags();
  }

  async getPhoneFlag(phone: string): Promise<PhoneFlag | null> {
    return this.orders.findPhoneFlag(phone);
  }

  async upsertPhoneFlag(input: {
    phone: string;
    isFlagged: boolean;
    reason?: string;
    updatedBy: string;
  }): Promise<PhoneFlag> {
    return this.orders.upsertPhoneFlag(input);
  }
}

export const adminService = new AdminService();
