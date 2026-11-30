/**
 * Express router for `/api/auth` endpoints.
 * Applies rate limiting, Zod schema validation, and requireAuth guards.
 */

import { Router } from 'express';
import {
  addressSchema,
  forgotPasswordSchema,
  googleAuthSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  updateProfileSchema,
} from '@shokh/shared';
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

const partialAddressSchema = addressSchema.innerType().partial();

/**
 * Creates and returns the configured `/api/auth` Express router.
 */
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
