import { z } from 'zod';
import { BD_DIVISIONS, isValidDistrictForDivision } from '../constants/bangladesh';
import { ORDER_STATUSES, PAYMENT_METHODS } from '../constants/store';
import { bdPhoneSchema, emailSchema } from './auth';

export const orderItemInputSchema = z.object({
  productId: z.string().trim().min(1),
  variantId: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const createOrderSchema = z
  .object({
    customer: z.object({
      name: z.string().trim().min(2, 'Full name is required').max(80),
      phone: bdPhoneSchema,
      email: emailSchema.optional().or(z.literal('')).transform((v) => (v ? v : undefined)),
    }),
    shippingAddress: z.object({
      division: z.enum(BD_DIVISIONS),
      district: z.string().trim().min(1, 'District is required'),
      addressLine: z.string().trim().min(5, 'Full delivery address is required').max(300),
      note: z.string().trim().max(300).optional(),
    }),
    items: z.array(orderItemInputSchema).min(1, 'Cart cannot be empty').max(30),
    paymentMethod: z.enum(PAYMENT_METHODS).default('COD'),
  })
  .refine(
    (data) =>
      isValidDistrictForDivision(data.shippingAddress.division, data.shippingAddress.district),
    {
      message: 'Selected district does not belong to the chosen division',
      path: ['shippingAddress', 'district'],
    },
  );

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum(ORDER_STATUSES),
  trackingCode: z.string().trim().max(100).optional(),
  note: z.string().trim().max(300).optional(),
});

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(4).max(40),
  phone: bdPhoneSchema,
});

export const updateStoreSettingsSchema = z.object({
  insideDhakaFee: z.number().int().min(0).max(2000),
  outsideDhakaFee: z.number().int().min(0).max(3000),
  freeShippingThreshold: z.number().int().min(0).max(100_000).nullable(),
  announcementText: z.string().trim().min(1).max(200),
  adminOrderEmail: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === '' ||
        val
          .split(',')
          .map((e) => e.trim())
          .filter(Boolean)
          .every((e) => emailSchema.safeParse(e).success),
      { message: 'Enter one or more valid comma-separated email addresses' },
    )
    .optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;
export type UpdateStoreSettingsInput = z.infer<typeof updateStoreSettingsSchema>;
