// Idempotent demo orders and COD phone risk flags seeder for local & Atlas MongoDB.
// Inserts historical orders across statuses/days so Admin charts and KPIs populate cleanly.

import mongoose from 'mongoose';
import type {
  OrderStatus,
  PaymentStatus,
  ProductWithVariants,
} from '@shokh/shared';
import { OrderModel } from '../models';
import { orderRepository, productRepository } from '../repositories';

// --- Helpers ---

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

interface DemoOrderSpec {
  orderNumber: string;
  daysOld: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  customerName: string;
  phone: string;
  email?: string;
  division: 'Dhaka' | 'Chattogram' | 'Sylhet' | 'Rajshahi';
  district: string;
  addressLine: string;
  productSlug: string;
  quantity: number;
  userId?: string;
}

const DEMO_ORDERS: DemoOrderSpec[] = [
  {
    orderNumber: 'SHK-DEMO-001',
    daysOld: 18,
    status: 'DELIVERED',
    paymentStatus: 'PAID',
    customerName: 'Tanvir Ahmed',
    phone: '01712345678',
    email: 'customer@shokh.bd',
    division: 'Dhaka',
    district: 'Dhaka',
    addressLine: 'House 14, Road 6, Dhanmondi, Dhaka 1205',
    productSlug: 'minimalist-matte-chrono-40mm',
    quantity: 1,
  },
  {
    orderNumber: 'SHK-DEMO-002',
    daysOld: 14,
    status: 'DELIVERED',
    paymentStatus: 'PAID',
    customerName: 'Nadia Rahman',
    phone: '01812345679',
    division: 'Chattogram',
    district: 'Chattogram',
    addressLine: 'Flat 4B, Nasirabad Housing Society, Chattogram',
    productSlug: 'acetate-square-uv400-frame',
    quantity: 2,
  },
  {
    orderNumber: 'SHK-DEMO-003',
    daysOld: 10,
    status: 'DELIVERED',
    paymentStatus: 'PAID',
    customerName: 'Farhan Hossain',
    phone: '01912345680',
    division: 'Dhaka',
    district: 'Dhaka',
    addressLine: 'Sector 7, Road 12, Uttara, Dhaka 1230',
    productSlug: 'full-grain-leather-moneybag',
    quantity: 2,
  },
  {
    orderNumber: 'SHK-DEMO-004',
    daysOld: 6,
    status: 'SHIPPED',
    paymentStatus: 'UNPAID',
    customerName: 'Sadia Islam',
    phone: '01612345681',
    division: 'Sylhet',
    district: 'Sylhet',
    addressLine: 'Zindabazar Main Road, Sylhet 3100',
    productSlug: 'heavyweight-220-gsm-boxy-tee',
    quantity: 3,
  },
  {
    orderNumber: 'SHK-DEMO-005',
    daysOld: 3,
    status: 'CONFIRMED',
    paymentStatus: 'UNPAID',
    customerName: 'Tanvir Ahmed',
    phone: '01712345678',
    email: 'customer@shokh.bd',
    division: 'Dhaka',
    district: 'Dhaka',
    addressLine: 'House 14, Road 6, Dhanmondi, Dhaka 1205',
    productSlug: 'steel-mesh-field-watch-38mm',
    quantity: 1,
  },
  {
    orderNumber: 'SHK-DEMO-006',
    daysOld: 1,
    status: 'PENDING',
    paymentStatus: 'UNPAID',
    customerName: 'Rafiqul Karim',
    phone: '01512345682',
    division: 'Rajshahi',
    district: 'Rajshahi',
    addressLine: 'Shaheb Bazar, Boalia, Rajshahi 6100',
    productSlug: 'titanium-wire-aviator-uv400',
    quantity: 1,
  },
  {
    orderNumber: 'SHK-DEMO-007',
    daysOld: 4,
    status: 'CANCELLED',
    paymentStatus: 'UNPAID',
    customerName: 'Kamrul Hasan',
    phone: '01819000111',
    division: 'Dhaka',
    district: 'Gazipur',
    addressLine: 'Chowrasta, Gazipur 1700',
    productSlug: 'royal-oud-amber-eau-de-parfum-50ml',
    quantity: 1,
  },
];

// --- Main Seeder ---

export async function seedDemoOrdersAndFlags(
  customerUserId: string,
  adminUserId: string,
): Promise<void> {
  const existingCount = await OrderModel.countDocuments({
    orderNumber: { $regex: /^SHK-DEMO-/ },
  });

  if (existingCount === 0) {
    const productCache = new Map<string, ProductWithVariants>();

    for (const spec of DEMO_ORDERS) {
      let product = productCache.get(spec.productSlug);
      if (!product) {
        const loaded = await productRepository.findBySlug(spec.productSlug);
        if (!loaded || !loaded.variants[0]) {
          continue;
        }
        product = loaded;
        productCache.set(spec.productSlug, loaded);
      }

      const variant = product.variants[0]!;
      const unitPrice = variant.priceOverride ?? product.basePrice;
      const subtotal = unitPrice * spec.quantity;
      const isDhaka = spec.district === 'Dhaka';
      const deliveryFee = subtotal >= 3000 ? 0 : isDhaka ? 70 : 130;
      const placedAt = daysAgo(spec.daysOld);

      await OrderModel.create({
        orderNumber: spec.orderNumber,
        ...(spec.email === 'customer@shokh.bd'
          ? { userId: new mongoose.Types.ObjectId(customerUserId) }
          : {}),
        customer: {
          name: spec.customerName,
          email: spec.email,
          phone: spec.phone,
        },
        shippingAddress: {
          division: spec.division,
          district: spec.district,
          addressLine: spec.addressLine,
          deliveryZone: isDhaka ? 'INSIDE_DHAKA' : 'OUTSIDE_DHAKA',
        },
        items: [
          {
            productId: new mongoose.Types.ObjectId(product.id),
            variantId: new mongoose.Types.ObjectId(variant.id),
            sku: variant.sku,
            title: product.title,
            attributes: variant.attributes,
            unitPrice,
            quantity: spec.quantity,
            imageUrl: variant.imageUrl ?? product.media[0]?.url,
          },
        ],
        subtotal,
        deliveryFee,
        discount: 0,
        total: subtotal + deliveryFee,
        paymentMethod: 'COD',
        paymentStatus: spec.paymentStatus,
        orderStatus: spec.status,
        statusHistory: [
          { status: 'PENDING', at: placedAt },
          ...(spec.status !== 'PENDING'
            ? [
                {
                  status: spec.status,
                  note: `Demo status (${spec.status})`,
                  at: new Date(placedAt.getTime() + 3_600_000),
                },
              ]
            : []),
        ],
        createdAt: placedAt,
        updatedAt: placedAt,
      });
    }
    console.log(`Seeded ${DEMO_ORDERS.length} demo orders across statuses.`);
  } else {
    console.log(`Demo orders already present (${existingCount}).`);
  }

  await orderRepository.upsertPhoneFlag({
    phone: '01819000111',
    isFlagged: true,
    reason: '2 consecutive COD parcel refusals in Gazipur',
    updatedBy: adminUserId,
  });

  await orderRepository.upsertPhoneFlag({
    phone: '01911223344',
    isFlagged: false,
    reason: 'Verified address via phone call',
    updatedBy: adminUserId,
  });

  console.log('Seeded demo COD phone risk flags.');
}
