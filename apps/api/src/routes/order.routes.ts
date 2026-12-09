// Express routers for public/customer order endpoints and admin order management.
// Applies orderRateLimiter, Zod validation, and auth/admin RBAC middleware.

import { Router } from 'express';
import {
  createOrderSchema,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  trackOrderSchema,
  updateOrderStatusSchema,
} from '@shokh/shared';
import { z } from 'zod';
import {
  bookOrderSteadfastHandler,
  syncOrderCourierStatusHandler,
} from '../controllers/courier.controller';
import {
  createOrderHandler,
  deleteAdminOrderHandler,
  getAdminOrderByIdHandler,
  getMyOrderByIdHandler,
  listAdminOrdersHandler,
  listMyOrdersHandler,
  trackOrderHandler,
  updateAdminOrderStatusHandler,
} from '../controllers/order.controller';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
} from '../middleware/auth.middleware';
import { orderRateLimiter } from '../middleware/rate-limit.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';

// --- Local Query Schemas ---

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const adminOrderQuerySchema = z.object({
  orderStatus: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  search: z.string().trim().max(100).optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// --- Public & Customer Order Router ---

export function createPublicOrderRouter(): Router {
  const router = Router();

  router.post(
    '/',
    orderRateLimiter,
    optionalAuth,
    validateBody(createOrderSchema),
    createOrderHandler,
  );
  router.post('/track', validateBody(trackOrderSchema), trackOrderHandler);
  router.get('/track', validateQuery(trackOrderSchema), trackOrderHandler);

  router.get(
    '/my',
    requireAuth,
    validateQuery(paginationQuerySchema),
    listMyOrdersHandler,
  );
  router.get('/my/:id', requireAuth, getMyOrderByIdHandler);

  return router;
}

// --- Admin Order Router ---

export function createAdminOrderRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireAdmin);

  router.get('/', validateQuery(adminOrderQuerySchema), listAdminOrdersHandler);
  router.get('/:id', getAdminOrderByIdHandler);
  router.patch(
    '/:id/status',
    validateBody(updateOrderStatusSchema),
    updateAdminOrderStatusHandler,
  );
  router.post('/:id/courier/book', bookOrderSteadfastHandler);
  router.post('/:id/courier/sync', syncOrderCourierStatusHandler);
  router.delete('/:id', deleteAdminOrderHandler);

  return router;
}
