// Express router for `/api/auth` endpoints.
// Applies rate limiting, Zod schema validation, and requireAuth guards.

import { Router } from 'express';
import {
  addressSchema,
  BD_DIVISIONS,
  bdPhoneSchema,
  forgotPasswordSchema,
  googleAuthSchema,
  isValidDistrictForDivision,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  updateProfileSchema,
} from '@shokh/shared';
import { z } from 'zod';
import {
  createAddressHandler,
  deleteAddressHandler,
  forgotPasswordHandler,
  getMeHandler,
  googleAuthHandler,
  listAddressesHandler,
  loginHandler,
  logoutHandler,
  refreshHandler,
  resetPasswordHandler,
  signupHandler,
  updateAddressHandler,
  updateMeHandler,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';
import {
  authRateLimiter,
  passwordResetRateLimiter,
} from '../middleware/rate-limit.middleware';
import { validateBody } from '../middleware/validate.middleware';

const partialAddressSchema = z
  .object({
    label: z.string().trim().min(1).max(30).optional(),
    recipientName: z.string().trim().min(2).max(80).optional(),
    phone: bdPhoneSchema.optional(),
    division: z.enum(BD_DIVISIONS).optional(),
    district: z.string().trim().min(1).optional(),
    addressLine: z.string().trim().min(5).max(300).optional(),
    isDefault: z.boolean().optional(),
  })
  .refine(
    (data) =>
      !data.division ||
      !data.district ||
      isValidDistrictForDivision(data.division, data.district),
    {
      message: 'Selected district does not belong to the chosen division',
      path: ['district'],
    },
  );

// Creates and returns the configured `/api/auth` Express router.
export function createAuthRouter(): Router {
  const router = Router();

  router.use(authRateLimiter);

  router.post('/signup', validateBody(signupSchema), signupHandler);
  router.post('/login', validateBody(loginSchema), loginHandler);
  router.post('/google', validateBody(googleAuthSchema), googleAuthHandler);
  router.post('/refresh', refreshHandler);
  router.post('/logout', logoutHandler);
  router.post(
    '/forgot-password',
    passwordResetRateLimiter,
    validateBody(forgotPasswordSchema),
    forgotPasswordHandler,
  );
  router.post(
    '/reset-password',
    passwordResetRateLimiter,
    validateBody(resetPasswordSchema),
    resetPasswordHandler,
  );

  router.get('/me', requireAuth, getMeHandler);
  router.patch(
    '/me',
    requireAuth,
    validateBody(updateProfileSchema),
    updateMeHandler,
  );

  router.get('/addresses', requireAuth, listAddressesHandler);
  router.post(
    '/addresses',
    requireAuth,
    validateBody(addressSchema),
    createAddressHandler,
  );
  router.patch(
    '/addresses/:id',
    requireAuth,
    validateBody(partialAddressSchema),
    updateAddressHandler,
  );
  router.delete('/addresses/:id', requireAuth, deleteAddressHandler);

  return router;
}
