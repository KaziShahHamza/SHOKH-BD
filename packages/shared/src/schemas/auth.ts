import { z } from 'zod';
import {
  BD_DIVISIONS,
  BD_PHONE_REGEX,
  isValidDistrictForDivision,
} from '../constants/bangladesh';

export const bdPhoneSchema = z
  .string()
  .trim()
  .regex(BD_PHONE_REGEX, 'Enter a valid 11-digit BD phone number (01XXXXXXXXX)');

export const emailSchema = z.string().trim().toLowerCase().email('Enter a valid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters');

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: emailSchema,
  phone: bdPhoneSchema.optional(),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required').max(128),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Invalid reset token').max(256),
  password: passwordSchema,
});

export const googleAuthSchema = z.object({
  idToken: z.string().trim().min(10, 'Google ID token is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: bdPhoneSchema.optional(),
});

export const addressSchema = z
  .object({
    label: z.string().trim().min(1).max(30).default('Home'),
    recipientName: z.string().trim().min(2).max(80),
    phone: bdPhoneSchema,
    division: z.enum(BD_DIVISIONS),
    district: z.string().trim().min(1),
    addressLine: z.string().trim().min(5, 'Please enter full delivery address').max(300),
    isDefault: z.boolean().optional().default(false),
  })
  .refine((data) => isValidDistrictForDivision(data.division, data.district), {
    message: 'Selected district does not belong to the chosen division',
    path: ['district'],
  });

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type GoogleAuthInput = z.infer<typeof googleAuthSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
