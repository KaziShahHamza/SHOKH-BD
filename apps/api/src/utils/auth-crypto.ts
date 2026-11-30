/**
 * Cryptographic, JWT, and HTTP-only cookie helpers for authentication.
 * Uses bcryptjs (cost 12), SHA-256 token hashing, and SameSite=Lax cookies.
 */

import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { CookieOptions, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { UserRole } from '@shokh/shared';
import { env } from '../config/env';

const BCRYPT_COST = 12;

export const ACCESS_COOKIE_NAME = 'shokh_access';
export const REFRESH_COOKIE_NAME = 'shokh_refresh';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
}

/**
 * Hashes a plaintext password using bcrypt with cost factor 12.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

/**
 * Compares a plaintext password against a stored bcrypt hash.
 */
export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

/**
 * Computes a hex-encoded SHA-256 digest for opaque refresh and reset tokens.
 */
export function sha256Hex(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/**
 * Generates a cryptographically secure random hex token.
 */
export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Signs a short-lived JWT access token.
 */
export function signAccessToken(payload: AccessTokenPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_ACCESS_TTL as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
}

/**
 * Verifies and decodes a JWT access token.
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as jwt.JwtPayload;
  if (!decoded.sub || !decoded.role) {
    throw new Error('Invalid access token payload');
  }
  return {
    sub: String(decoded.sub),
    role: decoded.role as UserRole,
  };
}

/**
 * Signs a long-lived JWT refresh token.
 */
export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: `${env.JWT_REFRESH_DAYS}d`,
  });
}

/**
 * Verifies and decodes a JWT refresh token.
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
  if (!decoded.sub || !decoded.jti) {
    throw new Error('Invalid refresh token payload');
  }
  return {
    sub: String(decoded.sub),
    jti: String(decoded.jti),
  };
}

function getBaseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  };
}

/**
 * Attaches HTTP-only access and refresh cookies to the response.
 */
export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
): void {
  const base = getBaseCookieOptions();
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...base,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...base,
    maxAge: env.JWT_REFRESH_DAYS * 24 * 60 * 60 * 1000,
  });
}

/**
 * Clears authentication cookies on logout or invalid session.
 */
export function clearAuthCookies(res: Response): void {
  const base = getBaseCookieOptions();
  res.clearCookie(ACCESS_COOKIE_NAME, base);
  res.clearCookie(REFRESH_COOKIE_NAME, base);
}
