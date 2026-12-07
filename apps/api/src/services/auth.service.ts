// Authentication, Google OAuth, password reset, and user address service.
// Enforces Repository Pattern via IUserRepository with zero direct DB imports.

import type {
  Address,
  AddressInput,
  LoginInput,
  SignupInput,
  UpdateProfileInput,
  User,
} from '@shokh/shared';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env';
import {
  ConflictError,
  type IUserRepository,
  type UserAuthRecord,
  userRepository,
} from '../repositories';
import {
  generateOpaqueToken,
  hashPassword,
  sha256Hex,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
} from '../utils/auth-crypto';
import {
  BadRequestError,
  ConflictHttpError,
  NotFoundHttpError,
  UnauthorizedError,
} from '../utils/http-error';
import {
  notificationService,
  type NotificationService,
} from './notification.service';

export interface AuthSessionResult {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ForgotPasswordResult {
  dispatched: boolean;
  email?: string;
  name?: string;
  resetToken?: string;
}

function toPublicUser(record: UserAuthRecord): User {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    ...(record.phone ? { phone: record.phone } : {}),
    role: record.role,
    isEmailVerified: record.isEmailVerified,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

// Business logic for authentication, session rotation, and saved BD addresses.
export class AuthService {
  private readonly googleClient: OAuth2Client | null;

  constructor(
    private readonly users: IUserRepository = userRepository,
    private readonly notifications: NotificationService = notificationService,
  ) {
    this.googleClient = env.GOOGLE_CLIENT_ID
      ? new OAuth2Client(env.GOOGLE_CLIENT_ID)
      : null;
  }

  private async issueSession(
    record: UserAuthRecord,
  ): Promise<AuthSessionResult> {
    const jti = generateOpaqueToken(16);
    const accessToken = signAccessToken({ sub: record.id, role: record.role });
    const refreshToken = signRefreshToken({ sub: record.id, jti });

    const expiresAt = new Date(
      Date.now() + env.JWT_REFRESH_DAYS * 24 * 60 * 60 * 1000,
    );
    await this.users.createAuthToken({
      userId: record.id,
      type: 'REFRESH',
      tokenHash: sha256Hex(refreshToken),
      expiresAt,
    });

    return {
      user: toPublicUser(record),
      accessToken,
      refreshToken,
    };
  }

  async signup(input: SignupInput): Promise<AuthSessionResult> {
    const passwordHash = await hashPassword(input.password);
    try {
      const created = await this.users.create({
        name: input.name,
        email: input.email,
        phone: input.phone,
        passwordHash,
        role: 'CUSTOMER',
        isEmailVerified: false,
      });
      return this.issueSession(created);
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictHttpError(
          'An account with this email already exists',
        );
      }
      throw error;
    }
  }

  async login(input: LoginInput): Promise<AuthSessionResult> {
    const user = await this.users.findByEmail(input.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValid = await verifyPassword(input.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.issueSession(user);
  }

  async googleAuth(idToken: string): Promise<AuthSessionResult> {
    if (!this.googleClient || !env.GOOGLE_CLIENT_ID) {
      throw new BadRequestError(
        'Google OAuth is not configured on this server',
      );
    }

    let payload;
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      throw new UnauthorizedError('Invalid Google ID token');
    }

    if (!payload?.sub || !payload.email || !payload.email_verified) {
      throw new UnauthorizedError('Google account email is not verified');
    }

    let user = await this.users.findByGoogleId(payload.sub);
    if (!user) {
      const existingByEmail = await this.users.findByEmail(payload.email);
      if (existingByEmail) {
        user = await this.users.updateById(existingByEmail.id, {
          googleId: payload.sub,
          isEmailVerified: true,
        });
      } else {
        user = await this.users.create({
          name: payload.name ?? payload.email.split('@')[0] ?? 'SEVEN WEAR Customer',
          email: payload.email,
          googleId: payload.sub,
          role: 'CUSTOMER',
          isEmailVerified: true,
        });
      }
    }

    if (!user) {
      throw new UnauthorizedError('Unable to authenticate Google account');
    }

    return this.issueSession(user);
  }

  async refreshSession(rawRefreshToken: string): Promise<AuthSessionResult> {
    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefreshToken);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const tokenHash = sha256Hex(rawRefreshToken);
    const storedToken = await this.users.findValidAuthToken(
      'REFRESH',
      tokenHash,
    );

    if (!storedToken) {
      // Possible token reuse after rotation; revoke all active refresh tokens for safety.
      await this.users.revokeAllUserTokens(decoded.sub, 'REFRESH');
      throw new UnauthorizedError('Refresh session expired or revoked');
    }

    await this.users.revokeAuthToken(storedToken.id);

    const user = await this.users.findById(storedToken.userId);
    if (!user) {
      throw new UnauthorizedError('Account no longer exists');
    }

    return this.issueSession(user);
  }

  async logout(rawRefreshToken?: string): Promise<void> {
    if (!rawRefreshToken) {
      return;
    }
    const stored = await this.users.findValidAuthToken(
      'REFRESH',
      sha256Hex(rawRefreshToken),
    );
    if (stored) {
      await this.users.revokeAuthToken(stored.id);
    }
  }

  async forgotPassword(email: string): Promise<ForgotPasswordResult> {
    const user = await this.users.findByEmail(email);
    if (!user) {
      return { dispatched: false };
    }

    await this.users.revokeAllUserTokens(user.id, 'PASSWORD_RESET');

    const resetToken = generateOpaqueToken(32);
    const expiresAt = new Date(
      Date.now() + env.RESET_PASSWORD_TOKEN_TTL_MINUTES * 60 * 1000,
    );

    await this.users.createAuthToken({
      userId: user.id,
      type: 'PASSWORD_RESET',
      tokenHash: sha256Hex(resetToken),
      expiresAt,
    });

    this.notifications.notifyPasswordReset(user.email, user.name, resetToken);

    return {
      dispatched: true,
      email: user.email,
      name: user.name,
      resetToken,
    };
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const tokenHash = sha256Hex(token);
    const stored = await this.users.findValidAuthToken(
      'PASSWORD_RESET',
      tokenHash,
    );
    if (!stored) {
      throw new BadRequestError('Invalid or expired password reset token');
    }

    const passwordHash = await hashPassword(newPassword);
    const updated = await this.users.updateById(stored.userId, {
      passwordHash,
    });
    if (!updated) {
      throw new NotFoundHttpError('User account not found');
    }

    await this.users.revokeAuthToken(stored.id);
    await this.users.revokeAllUserTokens(stored.userId, 'REFRESH');
  }

  async getMe(userId: string): Promise<User> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new NotFoundHttpError('User not found');
    }
    return toPublicUser(user);
  }

  async updateProfile(
    userId: string,
    patch: UpdateProfileInput,
  ): Promise<User> {
    const updated = await this.users.updateById(userId, patch);
    if (!updated) {
      throw new NotFoundHttpError('User not found');
    }
    return toPublicUser(updated);
  }

  async listAddresses(userId: string): Promise<Address[]> {
    return this.users.listAddresses(userId);
  }

  async createAddress(userId: string, input: AddressInput): Promise<Address> {
    return this.users.createAddress(userId, input);
  }

  async updateAddress(
    addressId: string,
    userId: string,
    patch: Partial<AddressInput>,
  ): Promise<Address> {
    const updated = await this.users.updateAddress(addressId, userId, patch);
    if (!updated) {
      throw new NotFoundHttpError('Address not found');
    }
    return updated;
  }

  async deleteAddress(addressId: string, userId: string): Promise<void> {
    const deleted = await this.users.deleteAddress(addressId, userId);
    if (!deleted) {
      throw new NotFoundHttpError('Address not found');
    }
  }
}

export const authService = new AuthService();
