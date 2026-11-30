/**
 * Express rate-limiting middleware for auth, password-reset, and checkout endpoints.
 * Mitigates credential stuffing, brute-force attacks, and automated abuse.
 */

import rateLimit from 'express-rate-limit';

/**
 * General rate limiter for `/api/auth/*` endpoints (30 requests per 15 minutes per IP).
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many authentication requests, please try again later.',
  },
});

/**
 * Stricter rate limiter for password reset endpoints (5 requests per 15 minutes per IP).
 */
export const passwordResetRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many password reset attempts, please try again later.',
  },
});
