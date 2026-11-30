/**
 * Authentication and role-based access control (RBAC) Express middleware.
 * Extracts JWT access tokens from HTTP-only cookies or Bearer headers.
 */

import type { NextFunction, Request, Response } from 'express';
import { ACCESS_COOKIE_NAME, verifyAccessToken } from '../utils/auth-crypto';
import { ForbiddenError, UnauthorizedError } from '../utils/http-error';

function extractAccessToken(req: Request): string | null {
  const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  return null;
}

/**
 * Requires a valid JWT access token and populates `req.user`.
 */
export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const token = extractAccessToken(req);
  if (!token) {
    next(new UnauthorizedError('Authentication required'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired session'));
  }
}

/**
 * Attaches `req.user` when a valid access token is present, allowing guest access otherwise.
 */
export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const token = extractAccessToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
  } catch {
    req.user = undefined;
  }
  next();
}

/**
 * Enforces that the authenticated user has the `ADMIN` role.
 */
export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    next(new UnauthorizedError('Authentication required'));
    return;
  }
  if (req.user.role !== 'ADMIN') {
    next(new ForbiddenError('Admin access required'));
    return;
  }
  next();
}
