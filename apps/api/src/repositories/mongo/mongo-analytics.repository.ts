/**
 * MongoDB implementation of IAnalyticsRepository using Mongoose aggregation pipelines.
 * Isolates all dashboard KPIs, revenue charts, and low-stock queries from services.
 */

import type { ProductVariant } from '@shokh/shared';
import { OrderModel, ProductVariantModel } from '../../models';
import type {
  CategoryBreakdownMetric,
  DashboardSummary,
  IAnalyticsRepository,
  RevenueGranularity,
  RevenueSeriesPoint,
  TopProductMetric,
} from '../interfaces/analytics.repository.interface';
import { mapProductVariant } from './mappers';

/**
 * Mongoose-backed implementation of IAnalyticsRepository.
 */
export class MongoAnalyticsRepository implements IAnalyticsRepository {
  async getDashboardSummary(
    fromDate: Date,
    toDate: Date,
  ): Promise<DashboardSummary> {
    const [result] = await OrderModel.aggregate<{
      totalRevenue: number;
      totalOrders: number;
      deliveredOrders: number;
      pendingOrders: number;
      cancelledOrders: number;
    }>([
      { $match: { createdAt: { $gte: fromDate, $lte: toDate } } },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: {
              $cond: [
                { $in: ['$orderStatus', ['CANCELLED', 'RETURNED']] },
                0,
                '$total',
              ],
            },
          },
          totalOrders: { $sum: 1 },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'DELIVERED'] }, 1, 0] },
          },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'PENDING'] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: {
              $cond: [
                { $in: ['$orderStatus', ['CANCELLED', 'RETURNED']] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    if (!result) {
      return {
        totalRevenue: 0,
        totalOrders: 0,
        deliveredOrders: 0,
        pendingOrders: 0,
        cancelledOrders: 0,
        averageOrderValue: 0,
      };
    }

    const activeOrders = result.totalOrders - result.cancelledOrders;
    return {
      totalRevenue: result.totalRevenue,
      totalOrders: result.totalOrders,
      deliveredOrders: result.deliveredOrders,
      pendingOrders: result.pendingOrders,
      cancelledOrders: result.cancelledOrders,
      averageOrderValue:
        activeOrders > 0 ? Math.round(result.totalRevenue / activeOrders) : 0,
    };
  }

  async getRevenueSeries(
    fromDate: Date,
    toDate: Date,
    granularity: RevenueGranularity,
  ): Promise<RevenueSeriesPoint[]> {
    const dateFormat = granularity === 'month' ? '%Y-%m' : '%Y-%m-%d';

    return OrderModel.aggregate<RevenueSeriesPoint>([
      {
        $match: {
          createdAt: { $gte: fromDate, $lte: toDate },
          orderStatus: { $nin: ['CANCELLED', 'RETURNED'] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          period: '$_id',
          revenue: 1,
          orders: 1,
        },
      },
    ]);
  }

  async getTopProducts(
    fromDate: Date,
    toDate: Date,
    limit = 10,
  ): Promise<TopProductMetric[]> {
    return OrderModel.aggregate<TopProductMetric>([
      {
        $match: {
          createdAt: { $gte: fromDate, $lte: toDate },
          orderStatus: { $nin: ['CANCELLED', 'RETURNED'] },
        },
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          title: { $first: '$items.title' },
          unitsSold: { $sum: '$items.quantity' },
          revenue: {
            $sum: { $multiply: ['$items.unitPrice', '$items.quantity'] },
          },
        },
      },
      { $sort: { revenue: -1, unitsSold: -1 } },
      { $limit: Math.max(1, Math.min(50, limit)) },
      {
        $project: {
          _id: 0,
          productId: { $toString: '$_id' },
          title: 1,
          unitsSold: 1,
          revenue: 1,
        },
      },
    ]);
  }

  async getLowStockVariants(limit = 20): Promise<ProductVariant[]> {
    const docs = await ProductVariantModel.find({
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    })
      .sort({ stock: 1 })
      .limit(Math.max(1, Math.min(100, limit)))
      .lean();

    return docs.map(mapProductVariant);
  }

  async getCategoryBreakdown(
    fromDate: Date,
    toDate: Date,
  ): Promise<CategoryBreakdownMetric[]> {
    return OrderModel.aggregate<CategoryBreakdownMetric>([
      {
        $match: {
          createdAt: { $gte: fromDate, $lte: toDate },
          orderStatus: { $nin: ['CANCELLED', 'RETURNED'] },
        },
      },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$product.category', 'unknown'] },
          orders: { $sum: '$items.quantity' },
          revenue: {
            $sum: { $multiply: ['$items.unitPrice', '$items.quantity'] },
          },
        },
      },
      { $sort: { revenue: -1 } },
      {
        $project: {
          _id: 0,
          category: '$_id',
          orders: 1,
          revenue: 1,
        },
      },
    ]);
  }
}
