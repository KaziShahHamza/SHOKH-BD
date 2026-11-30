/**
 * Express HTTP controller for authentication, profile, and saved BD address endpoints.
 * Delegates all business logic to AuthService and manages HTTP-only auth cookies.
 */

import type { NextFunction, Request, Response } from 'express';
import { authService } from '../services/auth.service';
import {
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
} from '../utils/auth-crypto';
import { UnauthorizedError } from '../utils/http-error';

/**
 * Handles customer signup and issues HTTP-only session cookies.
 */
export async function signupHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const session = await authService.signup(req.body);
    setAuthCookies(res, session.accessToken, session.refreshToken);
    res.status(201).json({ user: session.user });
  } catch (error) {
    next(error);
  }
}

/**
 * Handles email/password login and issues HTTP-only session cookies.
 */
export async function loginHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const session = await authService.login(req.body);
    setAuthCookies(res, session.accessToken, session.refreshToken);
    res.status(200).json({ user: session.user });
  } catch (error) {
    next(error);
  }
}

/**
 * Handles Google OAuth ID token login/registration and issues session cookies.
 */
export async function googleAuthHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const session = await authService.googleAuth(req.body.idToken);
    setAuthCookies(res, session.accessToken, session.refreshToken);
    res.status(200).json({ user: session.user });
  } catch (error) {
    next(error);
  }
}

/**
 * Rotates the refresh token cookie and issues a fresh access/refresh cookie pair.
 */
export async function refreshHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (typeof rawRefreshToken !== 'string' || rawRefreshToken.length === 0) {
      clearAuthCookies(res);
      throw new UnauthorizedError('Refresh token missing');
    }

    const session = await authService.refreshSession(rawRefreshToken);
    setAuthCookies(res, session.accessToken, session.refreshToken);
    res.status(200).json({ user: session.user });
  } catch (error) {
    clearAuthCookies(res);
    next(error);
  }
}

/**
 * Revokes the active refresh token and clears authentication cookies.
 */
export async function logoutHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    await authService.logout(
      typeof rawRefreshToken === 'string' ? rawRefreshToken : undefined,
    );
    clearAuthCookies(res);
    res.status(200).json({ ok: true });
  } catch (error) {
    next(error);
  }
}

/**
 * Initiates a password reset without revealing whether the email exists.
 */
export async function forgotPasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await authService.forgotPassword(req.body.email);
    res.status(200).json({
      message:
        'If an account exists for that email, a password reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Completes password reset using the raw reset token and revokes active sessions.
 */
export async function resetPasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await authService.resetPassword(req.body.token, req.body.password);
    clearAuthCookies(res);
    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
}

/**
 * Returns the authenticated user's profile.
 */
export async function getMeHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await authService.getMe(req.user!.id);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

/**
 * Updates the authenticated user's name or phone number.
 */
export async function updateMeHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await authService.updateProfile(req.user!.id, req.body);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

/**
 * Lists all saved delivery addresses belonging to the authenticated user.
 */
export async function listAddressesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const addresses = await authService.listAddresses(req.user!.id);
    res.status(200).json({ addresses });
  } catch (error) {
    next(error);
  }
}

/**
 * Creates a new saved Bangladesh delivery address for the authenticated user.
 */
export async function createAddressHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const address = await authService.createAddress(req.user!.id, req.body);
    res.status(201).json({ address });
  } catch (error) {
    next(error);
  }
}

/**
 * Updates an existing saved address owned by the authenticated user.
 */
export async function updateAddressHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const address = await authService.updateAddress(
      String(req.params.id),
      req.user!.id,
      req.body,
    );
    res.status(200).json({ address });
  } catch (error) {
    next(error);
  }
}

/**
 * Deletes a saved address owned by the authenticated user.
 */
export async function deleteAddressHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await authService.deleteAddress(String(req.params.id), req.user!.id);
    res.status(200).json({ ok: true });
  } catch (error) {
    next(error);
  }
}
