// Security tests for Auth, RBAC, IDOR, NoSQLi, and media SSRF validation.
// Exercises both Express HTTP middleware/routes and AuthService/media helpers.

import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { createOrderSchema } from '@shokh/shared';
import { createApp } from '../src/app';
import { ConsoleEmailProvider } from '../src/providers/email';
import { AuthService } from '../src/services/auth.service';
import { NotificationService } from '../src/services/notification.service';
import { OrderService } from '../src/services/order.service';
import { signAccessToken } from '../src/utils/auth-crypto';
import { ForbiddenError, UnauthorizedError } from '../src/utils/http-error';
import { normalizeAndValidateMedia } from '../src/utils/media-validation';
import {
  InMemoryOrderRepository,
  InMemoryProductRepository,
  InMemoryUserRepository,
} from './helpers/in-memory-repos';

describe('Auth, RBAC, IDOR, NoSQLi & Media Validation', () => {
  let server: http.Server;
  let baseUrl = '';

  before(async () => {
    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Failed to bind test server');
    }
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await mongoose.disconnect().catch(() => undefined);
  });

  // --- HTTP RBAC & NoSQLi Boundary Tests ---

  it('returns 200 on /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { status: string };
    assert.equal(body.status, 'ok');
  });

  it('blocks unauthenticated requests to protected and admin routes with 401', async () => {
    const endpoints = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'GET', path: '/api/orders/my' },
      { method: 'GET', path: '/api/admin/products' },
      { method: 'GET', path: '/api/admin/orders' },
      { method: 'GET', path: '/api/admin/analytics' },
      { method: 'GET', path: '/api/admin/settings' },
      { method: 'GET', path: '/api/admin/phone-flags' },
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(
        res.status,
        401,
        `${ep.method} ${ep.path} should return 401`,
      );
    }
  });

  it('blocks CUSTOMER tokens from all /api/admin/* endpoints with 403', async () => {
    const customerToken = signAccessToken({ sub: 'cust-1', role: 'CUSTOMER' });
    const adminPaths = [
      '/api/admin/products',
      '/api/admin/orders',
      '/api/admin/analytics',
      '/api/admin/settings',
      '/api/admin/phone-flags',
    ];

    for (const path of adminPaths) {
      const res = await fetch(`${baseUrl}${path}`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
      assert.equal(res.status, 403, `${path} should return 403 for CUSTOMER`);
    }
  });

  it('rejects NoSQL injection operator objects via Zod validation (400)', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: { $ne: '' }, password: { $gt: '' } }),
    });
    assert.equal(loginRes.status, 400);

    const trackRes = await fetch(`${baseUrl}/api/orders/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber: { $ne: null },
        phone: '01712345678',
      }),
    });
    assert.equal(trackRes.status, 400);
  });

  // --- AuthService Security & Token Rotation ---

  it('prevents role escalation, rotates refresh tokens, and revokes on reuse', async () => {
    const userRepo = new InMemoryUserRepository();
    const productRepo = new InMemoryProductRepository();
    const orderRepo = new InMemoryOrderRepository(productRepo);
    const notifications = new NotificationService(
      new ConsoleEmailProvider(),
      orderRepo,
    );
    const auth = new AuthService(userRepo, notifications);

    const signup = await auth.signup({
      name: 'Ayesha',
      email: 'ayesha@example.com',
      phone: '01712345678',
      password: 'Password123!',
      role: 'ADMIN',
    } as never);

    assert.equal(signup.user.role, 'CUSTOMER');
    assert.equal('passwordHash' in signup.user, false);

    const rotated = await auth.refreshSession(signup.refreshToken);
    assert.notEqual(rotated.refreshToken, signup.refreshToken);

    await assert.rejects(
      () => auth.refreshSession(signup.refreshToken),
      (err: unknown) => err instanceof UnauthorizedError,
    );

    // Reuse detection must also revoke the newly rotated token
    await assert.rejects(
      () => auth.refreshSession(rotated.refreshToken),
      (err: unknown) => err instanceof UnauthorizedError,
    );
  });

  it('prevents IDOR on addresses and customer orders', async () => {
    const userRepo = new InMemoryUserRepository();
    const productRepo = new InMemoryProductRepository();
    const orderRepo = new InMemoryOrderRepository(productRepo);
    const notifications = new NotificationService(
      new ConsoleEmailProvider(),
      orderRepo,
    );
    const auth = new AuthService(userRepo, notifications);
    const orders = new OrderService(orderRepo, productRepo, notifications);

    const userA = await auth.signup({
      name: 'User A',
      email: 'a@example.com',
      password: 'Password123!',
    });
    const userB = await auth.signup({
      name: 'User B',
      email: 'b@example.com',
      password: 'Password123!',
    });

    const addrA = await auth.createAddress(userA.user.id, {
      label: 'Home',
      recipientName: 'User A',
      phone: '01712345678',
      division: 'Dhaka',
      district: 'Dhaka',
      addressLine: 'House 10, Road 4, Dhanmondi',
      isDefault: true,
    });

    await assert.rejects(() =>
      auth.updateAddress(addrA.id, userB.user.id, { label: 'Hacked' }),
    );

    const product = await productRepo.create({
      title: 'Minimal Watch',
      slug: 'minimal-watch',
      category: 'watches',
      description: 'Brushed steel minimalist timepiece.',
      basePrice: 2500,
      media: [],
      specs: {},
    });
    const variant = await productRepo.createVariant({
      productId: product.id,
      sku: 'WTC-01',
      attributes: { strap: 'Leather' },
      stock: 5,
    });

    const orderA = await orders.placeOrder(
      {
        customer: { name: 'User A', phone: '01712345678' },
        shippingAddress: {
          division: 'Dhaka',
          district: 'Dhaka',
          addressLine: 'House 10, Dhanmondi',
        },
        items: [{ productId: product.id, variantId: variant.id, quantity: 1 }],
        paymentMethod: 'COD',
      },
      userA.user.id,
    );

    await assert.rejects(
      () => orders.getMyOrderById(orderA.id, userB.user.id),
      (err: unknown) => err instanceof ForbiddenError,
    );
  });

  // --- Media SSRF & Price-Tampering Schema Guards ---

  it('blocks SSRF/non-HTTPS media URLs and extracts YouTube IDs', () => {
    assert.throws(() =>
      normalizeAndValidateMedia([
        {
          type: 'IMAGE',
          source: 'EXTERNAL_URL',
          url: 'https://127.0.0.1/secret.png',
          isPrimary: true,
          sortOrder: 0,
        },
      ]),
    );

    assert.throws(() =>
      normalizeAndValidateMedia([
        {
          type: 'IMAGE',
          source: 'EXTERNAL_URL',
          url: 'https://169.254.169.254/latest/meta-data',
          isPrimary: true,
          sortOrder: 0,
        },
      ]),
    );

    const valid = normalizeAndValidateMedia([
      {
        type: 'YOUTUBE_VIDEO',
        source: 'YOUTUBE',
        url: 'https://youtu.be/dQw4w9WgXcQ',
        isPrimary: false,
        sortOrder: 0,
      },
    ]);
    assert.equal(valid[0]?.youtubeId, 'dQw4w9WgXcQ');
  });

  it('strips client-supplied price fields in createOrderSchema', () => {
    const parsed = createOrderSchema.parse({
      customer: { name: 'Tamper Test', phone: '01712345678' },
      shippingAddress: {
        division: 'Dhaka',
        district: 'Dhaka',
        addressLine: 'House 1, Road 1, Banani',
      },
      items: [{ productId: 'p1', variantId: 'v1', quantity: 1, unitPrice: 1 }],
      total: 1,
      deliveryFee: 0,
    });

    assert.equal('total' in parsed, false);
    assert.equal('deliveryFee' in parsed, false);
    assert.equal('unitPrice' in (parsed.items[0] ?? {}), false);
  });
});
