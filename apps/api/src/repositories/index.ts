/**
 * Repository registry exporting interfaces, errors, and active MongoDB instances.
 * Services import repositories from this module to remain decoupled from Mongoose.
 */

import { MongoAnalyticsRepository } from './mongo/mongo-analytics.repository';
import { MongoOrderRepository } from './mongo/mongo-order.repository';
import { MongoProductRepository } from './mongo/mongo-product.repository';
import { MongoUserRepository } from './mongo/mongo-user.repository';

export * from './errors';
export * from './interfaces/analytics.repository.interface';
export * from './interfaces/common';
export * from './interfaces/order.repository.interface';
export * from './interfaces/product.repository.interface';
export * from './interfaces/user.repository.interface';

export const userRepository = new MongoUserRepository();
export const productRepository = new MongoProductRepository();
export const orderRepository = new MongoOrderRepository();
export const analyticsRepository = new MongoAnalyticsRepository();
