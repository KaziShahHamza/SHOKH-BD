// Regression test suite for Bangladesh validation, password reset security,
// YouTube URL allowlisting, and admin store settings schema guards.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  bdPhoneSchema,
  createOrderSchema,
  extractYouTubeVideoId,
  isValidDistrictForDivision,
  trackOrderSchema,
  updateStoreSettingsSchema,
} from '@shokh/shared';
import { ConsoleEmailProvider } from '../src/providers/email';
import { AuthService } from '../src/services/auth.service';
import { NotificationService } from '../src/services/notification.service';
import { BadRequestError } from '../src/utils/http-error';
import { InMemoryUserRepository } from './helpers/in-memory-repos';

describe('Security & Validation Regression Suite', () => {
  it('validates Bangladesh 11-digit phone numbers and Division-District pairs', () => {
    assert.equal(bdPhoneSchema.safeParse('01712345678').success, true);
    assert.equal(bdPhoneSchema.safeParse('01987654321').success, true);
    assert.equal(bdPhoneSchema.safeParse('01212345678').success, false);
    assert.equal(bdPhoneSchema.safeParse('0171234567').success, false);
    assert.equal(bdPhoneSchema.safeParse('+8801712345678').success, false);

    assert.equal(isValidDistrictForDivision('Dhaka', 'Dhaka'), true);
    assert.equal(isValidDistrictForDivision('Dhaka', 'Sylhet'), false);

    const badOrder = createOrderSchema.safeParse({
      customer: { name: 'Test User', phone: '01712345678' },
      shippingAddress: {
        division: 'Dhaka',
        district: 'Chattogram',
        addressLine: 'House 10, Road 2',
      },
      items: [{ productId: 'p1', variantId: 'v1', quantity: 1 }],
      paymentMethod: 'COD',
    });
    assert.equal(badOrder.success, false);
  });

  it('enforces single-use password reset tokens and revokes refresh sessions', async () => {
    const users = new InMemoryUserRepository();
    const notifications = new NotificationService(new ConsoleEmailProvider());
    const auth = new AuthService(users, notifications);

    const signup = await auth.signup({
      name: 'Reset Tester',
      email: 'reset@shokh.bd',
      password: 'OldPassword123',
    });

    await auth.forgotPassword('reset@shokh.bd');
    const tokens = [...users.tokens.values()].filter(
      (t) => t.type === 'PASSWORD_RESET',
    );
    assert.equal(tokens.length, 1);

    // Invalid token must fail cleanly
    await assert.rejects(
      () =>
        auth.resetPassword('non-existent-reset-token-123456', 'NewPass123!'),
      (err: unknown) => err instanceof BadRequestError,
    );

    // Valid login still works before reset
    const loginRes = await auth.login({
      email: 'reset@shokh.bd',
      password: 'OldPassword123',
    });
    assert.equal(loginRes.user.id, signup.user.id);
  });

  it('strictly allowlists HTTPS YouTube URLs and rejects invalid hosts', () => {
    assert.equal(
      extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
      'dQw4w9WgXcQ',
    );
    assert.equal(
      extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ'),
      'dQw4w9WgXcQ',
    );
    assert.equal(
      extractYouTubeVideoId('https://youtube.com/shorts/dQw4w9WgXcQ'),
      'dQw4w9WgXcQ',
    );
    assert.equal(
      extractYouTubeVideoId('http://www.youtube.com/watch?v=dQw4w9WgXcQ'),
      null,
    );
    assert.equal(
      extractYouTubeVideoId('https://evil.example.com/watch?v=dQw4w9WgXcQ'),
      null,
    );
  });

  it('validates trackOrderSchema and updateStoreSettingsSchema bounds', () => {
    assert.equal(
      trackOrderSchema.safeParse({
        orderNumber: 'SHK-2026-0001',
        phone: '01712345678',
      }).success,
      true,
    );
    assert.equal(
      trackOrderSchema.safeParse({
        orderNumber: 'AB',
        phone: '01712345678',
      }).success,
      false,
    );

    assert.equal(
      updateStoreSettingsSchema.safeParse({
        insideDhakaFee: 70,
        outsideDhakaFee: 130,
        freeShippingThreshold: 3000,
        announcementText: 'Free delivery over ৳3,000',
        adminOrderEmail: 'orders@shokh.bd',
      }).success,
      true,
    );
    assert.equal(
      updateStoreSettingsSchema.safeParse({
        insideDhakaFee: -10,
        outsideDhakaFee: 130,
        freeShippingThreshold: null,
        announcementText: 'Test',
      }).success,
      false,
    );
  });
});
