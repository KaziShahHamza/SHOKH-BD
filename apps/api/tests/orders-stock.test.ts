// Integration tests for COD order pricing, BD shipping, and atomic stock.
// Verifies zero overselling under concurrency and stock restoration on cancel.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConsoleEmailProvider } from '../src/providers/email';
import { NotificationService } from '../src/services/notification.service';
import { OrderService } from '../src/services/order.service';
import { BadRequestError, ConflictHttpError } from '../src/utils/http-error';
import {
  InMemoryOrderRepository,
  InMemoryProductRepository,
} from './helpers/in-memory-repos';

function setupTestContext() {
  const productRepo = new InMemoryProductRepository();
  const orderRepo = new InMemoryOrderRepository(productRepo);
  const notifications = new NotificationService(
    new ConsoleEmailProvider(),
    orderRepo,
  );
  const orderService = new OrderService(orderRepo, productRepo, notifications);
  return { productRepo, orderRepo, orderService };
}

describe('COD Orders, BD Shipping & Atomic Stock', () => {
  // --- Server-Side Pricing & BD Shipping ---

  it('calculates server-side price, Dhaka/Outside-Dhaka fees, and free threshold', async () => {
    const { productRepo, orderService } = setupTestContext();

    const product = await productRepo.create({
      title: 'Classic Polo T-Shirt',
      slug: 'classic-polo-tshirt',
      category: 'tshirts',
      description: '220 GSM combed cotton t-shirt.',
      basePrice: 1200,
      media: [],
      specs: {},
    });
    const variant = await productRepo.createVariant({
      productId: product.id,
      sku: 'TSH-BLK-M',
      attributes: { size: 'M', color: 'Black' },
      priceOverride: 1350,
      stock: 10,
    });

    const insideDhaka = await orderService.placeOrder({
      customer: { name: 'Karim', phone: '01711111111' },
      shippingAddress: {
        division: 'Dhaka',
        district: 'Dhaka',
        addressLine: 'Road 12, Uttara',
      },
      items: [{ productId: product.id, variantId: variant.id, quantity: 1 }],
      paymentMethod: 'COD',
    });

    assert.equal(insideDhaka.subtotal, 1350);
    assert.equal(insideDhaka.deliveryFee, 70);
    assert.equal(insideDhaka.total, 1420);

    const outsideDhaka = await orderService.placeOrder({
      customer: { name: 'Rahim', phone: '01811111111' },
      shippingAddress: {
        division: 'Chattogram',
        district: 'Chattogram',
        addressLine: 'GEC Circle, Chattogram',
      },
      items: [{ productId: product.id, variantId: variant.id, quantity: 1 }],
      paymentMethod: 'COD',
    });

    assert.equal(outsideDhaka.deliveryFee, 130);
    assert.equal(outsideDhaka.total, 1480);

    // 3 * 1350 = 4050 >= 3000 freeShippingThreshold -> deliveryFee = 0
    const freeShipping = await orderService.placeOrder({
      customer: { name: 'Nadia', phone: '01911111111' },
      shippingAddress: {
        division: 'Sylhet',
        district: 'Sylhet',
        addressLine: 'Zindabazar, Sylhet',
      },
      items: [{ productId: product.id, variantId: variant.id, quantity: 3 }],
      paymentMethod: 'COD',
    });

    assert.equal(freeShipping.subtotal, 4050);
    assert.equal(freeShipping.deliveryFee, 0);
    assert.equal(freeShipping.total, 4050);
  });

  // --- Atomic Stock Concurrency & Restoration ---

  it('prevents overselling when two concurrent orders compete for last item', async () => {
    const { productRepo, orderService } = setupTestContext();

    const product = await productRepo.create({
      title: 'Limited Gift Box',
      slug: 'limited-gift-box',
      category: 'gift',
      description: 'Curated luxury gift box.',
      basePrice: 2000,
      media: [],
      specs: {},
    });
    const variant = await productRepo.createVariant({
      productId: product.id,
      sku: 'GFT-LTD-01',
      attributes: { edition: 'Gold' },
      stock: 1,
    });

    const results = await Promise.allSettled([
      orderService.placeOrder({
        customer: { name: 'Buyer 1', phone: '01700000001' },
        shippingAddress: {
          division: 'Dhaka',
          district: 'Dhaka',
          addressLine: 'Banani, Dhaka',
        },
        items: [{ productId: product.id, variantId: variant.id, quantity: 1 }],
        paymentMethod: 'COD',
      }),
      orderService.placeOrder({
        customer: { name: 'Buyer 2', phone: '01700000002' },
        shippingAddress: {
          division: 'Dhaka',
          district: 'Dhaka',
          addressLine: 'Gulshan, Dhaka',
        },
        items: [{ productId: product.id, variantId: variant.id, quantity: 1 }],
        paymentMethod: 'COD',
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    assert.equal(fulfilled.length, 1);
    assert.equal(rejected.length, 1);
    assert.ok(rejected[0]?.reason instanceof ConflictHttpError);

    const updatedVariant = await productRepo.findVariantById(variant.id);
    assert.equal(updatedVariant?.stock, 0);
  });

  it('restores stock on CANCELLED and marks COD PAID on DELIVERED', async () => {
    const { productRepo, orderService } = setupTestContext();

    const product = await productRepo.create({
      title: 'Aviator Sunglasses',
      slug: 'aviator-sunglasses',
      category: 'glasses',
      description: 'UV400 polarized sunglasses.',
      basePrice: 1800,
      media: [],
      specs: {},
    });
    const variant = await productRepo.createVariant({
      productId: product.id,
      sku: 'GLS-AVT-01',
      attributes: { frame: 'Gold' },
      stock: 5,
    });

    const order1 = await orderService.placeOrder({
      customer: { name: 'Tanvir', phone: '01611111111' },
      shippingAddress: {
        division: 'Dhaka',
        district: 'Dhaka',
        addressLine: 'Mirpur 10, Dhaka',
      },
      items: [{ productId: product.id, variantId: variant.id, quantity: 2 }],
      paymentMethod: 'COD',
    });

    assert.equal((await productRepo.findVariantById(variant.id))?.stock, 3);

    await orderService.updateAdminOrderStatus(
      order1.id,
      { orderStatus: 'CANCELLED', note: 'Customer requested cancel' },
      'admin-1',
    );
    assert.equal((await productRepo.findVariantById(variant.id))?.stock, 5);

    const order2 = await orderService.placeOrder({
      customer: { name: 'Sadia', phone: '01511111111' },
      shippingAddress: {
        division: 'Dhaka',
        district: 'Dhaka',
        addressLine: 'Bashundhara R/A',
      },
      items: [{ productId: product.id, variantId: variant.id, quantity: 1 }],
      paymentMethod: 'COD',
    });

    const delivered = await orderService.updateAdminOrderStatus(
      order2.id,
      { orderStatus: 'DELIVERED' },
      'admin-1',
    );
    assert.equal(delivered.paymentStatus, 'PAID');

    await assert.rejects(
      () =>
        orderService.updateAdminOrderStatus(
          order2.id,
          { orderStatus: 'PENDING' },
          'admin-1',
        ),
      (err: unknown) => err instanceof BadRequestError,
    );
  });
});
