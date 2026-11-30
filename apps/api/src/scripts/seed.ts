// Idempotent database seed script for SHOKH demo products, admin, customer, and orders.
// Run via `npm run seed --workspace=@shokh/api` to populate MongoDB Atlas.

import mongoose from 'mongoose';
import { connectDatabase } from '../config/database';
import { env } from '../config/env';
import {
  orderRepository,
  productRepository,
  userRepository,
} from '../repositories';
import { hashPassword } from '../utils/auth-crypto';
import { SEED_PRODUCTS } from './seed-data';

// --- Demo Credentials ---

const ADMIN_EMAIL = 'admin@shokh.bd';
const ADMIN_PASS = 'Admin@123456';
const CUSTOMER_EMAIL = 'customer@shokh.bd';
const CUSTOMER_PASS = 'Customer@123456';

// --- Seed Runner ---

async function runSeed(): Promise<void> {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required in apps/api/.env to run seed.');
  }

  await connectDatabase();

  // 1. Ensure Demo Admin
  let adminUser = await userRepository.findByEmail(ADMIN_EMAIL);
  if (!adminUser) {
    adminUser = await userRepository.create({
      name: 'SHOKH Admin',
      email: ADMIN_EMAIL,
      phone: '01700000001',
      passwordHash: await hashPassword(ADMIN_PASS),
      role: 'ADMIN',
      isEmailVerified: true,
    });
    console.log(`Created demo admin: ${ADMIN_EMAIL} / ${ADMIN_PASS}`);
  } else {
    console.log(`Demo admin already exists: ${ADMIN_EMAIL}`);
  }

  // 2. Ensure Demo Customer + Saved Dhaka Address
  let customerUser = await userRepository.findByEmail(CUSTOMER_EMAIL);
  if (!customerUser) {
    customerUser = await userRepository.create({
      name: 'Tanvir Ahmed',
      email: CUSTOMER_EMAIL,
      phone: '01712345678',
      passwordHash: await hashPassword(CUSTOMER_PASS),
      role: 'CUSTOMER',
      isEmailVerified: true,
    });
    await userRepository.createAddress(customerUser.id, {
      label: 'Home',
      recipientName: 'Tanvir Ahmed',
      phone: '01712345678',
      division: 'Dhaka',
      district: 'Dhaka',
      addressLine: 'House 14, Road 6, Dhanmondi, Dhaka 1205',
      isDefault: true,
    });
    console.log(`Created demo customer: ${CUSTOMER_EMAIL} / ${CUSTOMER_PASS}`);
  } else {
    console.log(`Demo customer already exists: ${CUSTOMER_EMAIL}`);
  }

  // 3. Ensure Demo Products & Variants
  let firstProductId = '';
  let firstVariantId = '';
  let firstSku = '';
  let firstTitle = '';
  let firstPrice = 0;

  for (const item of SEED_PRODUCTS) {
    const existing = await productRepository.findBySlug(item.slug);
    if (existing) {
      if (!firstProductId && existing.variants[0]) {
        firstProductId = existing.id;
        firstVariantId = existing.variants[0].id;
        firstSku = existing.variants[0].sku;
        firstTitle = existing.title;
        firstPrice = existing.variants[0].priceOverride ?? existing.basePrice;
      }
      continue;
    }

    const created = await productRepository.create({
      title: item.title,
      slug: item.slug,
      category: item.category,
      description: item.description,
      basePrice: item.basePrice,
      compareAtPrice: item.compareAtPrice,
      media: item.media,
      specs: item.specs,
      status: 'ACTIVE',
      isFeatured: item.isFeatured,
    });

    for (const variant of item.variants) {
      const createdVariant = await productRepository.createVariant({
        productId: created.id,
        sku: variant.sku,
        attributes: variant.attributes,
        priceOverride: variant.priceOverride,
        stock: variant.stock,
        lowStockThreshold: variant.lowStockThreshold,
        imageUrl: variant.imageUrl,
        isActive: true,
      });

      if (!firstProductId) {
        firstProductId = created.id;
        firstVariantId = createdVariant.id;
        firstSku = createdVariant.sku;
        firstTitle = created.title;
        firstPrice = createdVariant.priceOverride ?? created.basePrice;
      }
    }
    console.log(`Seeded product: ${item.title}`);
  }

  // 4. Ensure Demo Orders for Customer & Admin Analytics
  const existingOrders = await orderRepository.listByUserId(customerUser.id, {
    page: 1,
    limit: 5,
  });

  if (existingOrders.total === 0 && firstProductId && firstVariantId) {
    const demoOrder = await orderRepository.createWithAtomicStock({
      orderNumber: 'SHK-DEMO-001',
      userId: customerUser.id,
      customer: {
        name: 'Tanvir Ahmed',
        email: CUSTOMER_EMAIL,
        phone: '01712345678',
      },
      shippingAddress: {
        division: 'Dhaka',
        district: 'Dhaka',
        addressLine: 'House 14, Road 6, Dhanmondi, Dhaka 1205',
        deliveryZone: 'INSIDE_DHAKA',
      },
      items: [
        {
          productId: firstProductId,
          variantId: firstVariantId,
          sku: firstSku,
          title: firstTitle,
          attributes: { Color: 'Obsidian Black', Strap: 'Matte Steel' },
          unitPrice: firstPrice,
          quantity: 1,
        },
      ],
      subtotal: firstPrice,
      deliveryFee: 70,
      discount: 0,
      total: firstPrice + 70,
      paymentMethod: 'COD',
    });
    await orderRepository.updateStatusWithStockAdjustment(demoOrder.id, {
      orderStatus: 'CONFIRMED',
      note: 'Confirmed via phone call',
      updatedBy: adminUser.id,
    });
    console.log('Seeded demo order: SHK-DEMO-001');
  }

  console.log('SHOKH seed completed successfully.');
}

runSeed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => undefined);
  });
