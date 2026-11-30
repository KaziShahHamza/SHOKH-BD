// Express routers for public storefront settings and admin analytics/settings.
// Enforces Zod validation and requireAuth + requireAdmin RBAC on admin routes.

import { Router } from 'express';
import { bdPhoneSchema, updateStoreSettingsSchema } from '@shokh/shared';
import { z } from 'zod';
import {
  getAdminAnalyticsHandler,
  getAdminSettingsHandler,
  getPublicSettingsHandler,
  listPhoneFlagsHandler,
  updateAdminSettingsHandler,
  upsertPhoneFlagHandler,
} from '../controllers/admin.controller';
import { requireAdmin, requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';

// --- Local Validation Schemas ---

const analyticsQuerySchema = z.object({
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  granularity: z.enum(['day', 'month']).optional().default('day'),
});

const upsertPhoneFlagSchema = z.object({
  phone: bdPhoneSchema,
  isFlagged: z.boolean(),
  reason: z.string().trim().max(240).optional(),
});

// --- Public Settings Router ---

export function createPublicSettingsRouter(): Router {
  const router = Router();
  router.get('/', getPublicSettingsHandler);
  return router;
}

// --- Admin Analytics, Settings & Flags Router ---

export function createAdminConfigRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireAdmin);

  router.get(
    '/analytics',
    validateQuery(analyticsQuerySchema),
    getAdminAnalyticsHandler,
  );
  router.get('/settings', getAdminSettingsHandler);
  router.patch(
    '/settings',
    validateBody(updateStoreSettingsSchema),
    updateAdminSettingsHandler,
  );
  router.get('/phone-flags', listPhoneFlagsHandler);
  router.put(
    '/phone-flags',
    validateBody(upsertPhoneFlagSchema),
    upsertPhoneFlagHandler,
  );

  return router;
}
