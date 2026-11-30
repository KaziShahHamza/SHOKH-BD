// Express rate-limiting middleware for auth, password-reset, and order APIs.
// Mitigates credential stuffing, brute-force attacks, and COD order spam.

import rateLimit from 'express-rate-limit';

// --- Auth Rate Limiters ---

// General rate limiter for `/api/auth/*` endpoints (30 requests per 15m/IP).
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many authentication requests, please try again later.',
  },
});

// Stricter rate limiter for password reset endpoints (5 requests per 15m/IP).
export const passwordResetRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many password reset attempts, please try again later.',
  },
});

// --- Checkout Rate Limiter ---

// Rate limiter for COD order placement (15 orders per 15m/IP).
export const orderRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many order attempts, please try again shortly.',
  },
});
