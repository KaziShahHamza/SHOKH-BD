// Validates and exports runtime environment configuration for the SHOKH API.
// Uses Zod to fail fast on invalid configuration values.

import 'dotenv/config';
import { z } from 'zod';

// --- Development Fallbacks ---

const DEV_ACCESS_SECRET =
  'shokh-dev-access-secret-change-in-production-32chars';
const DEV_REFRESH_SECRET =
  'shokh-dev-refresh-secret-change-in-production-32chars';

// --- Environment Validation Schema ---

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    WEB_ORIGIN: z.string().url().default('http://localhost:3000'),
    MONGODB_URI: z
      .string()
      .regex(/^mongodb(\+srv)?:\/\//, 'Must be a valid MongoDB connection URI')
      .optional(),
    MONGODB_DB_NAME: z.string().min(1).default('shokh'),
    JWT_ACCESS_SECRET: z.string().min(32).optional(),
    JWT_REFRESH_SECRET: z.string().min(32).optional(),
    JWT_ACCESS_TTL: z.string().min(1).default('15m'),
    JWT_REFRESH_DAYS: z.coerce.number().int().min(1).max(30).default(14),
    GOOGLE_CLIENT_ID: z.string().min(1).optional(),
    RESET_PASSWORD_TOKEN_TTL_MINUTES: z.coerce
      .number()
      .int()
      .min(5)
      .max(120)
      .default(30),
    CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
    CLOUDINARY_API_KEY: z.string().min(1).optional(),
    CLOUDINARY_API_SECRET: z.string().min(1).optional(),
    EMAIL_PROVIDER: z.enum(['console', 'smtp', 'resend']).default('console'),
    EMAIL_FROM: z.string().min(1).default('SEVEN WEAR <no-reply@sevenwear.live>'),
    ADMIN_ORDER_EMAIL: z.string().email().optional(),
    SMTP_HOST: z.string().min(1).optional(),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(465),
    SMTP_USER: z.string().min(1).optional(),
    SMTP_PASS: z.string().min(1).optional(),
    RESEND_API_KEY: z.string().min(1).optional(),
    STEADFAST_API_KEY: z.string().min(1).optional(),
    STEADFAST_SECRET_KEY: z.string().min(1).optional(),
    STEADFAST_BASE_URL: z
      .string()
      .url()
      .default('https://portal.packzy.com/api/v1'),
    STEADFAST_WEBHOOK_SECRET: z.string().min(1).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (!data.JWT_ACCESS_SECRET) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_ACCESS_SECRET'],
          message: 'JWT_ACCESS_SECRET is required in production',
        });
      }
      if (!data.JWT_REFRESH_SECRET) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_REFRESH_SECRET'],
          message: 'JWT_REFRESH_SECRET is required in production',
        });
      }
    }
  });

// --- Loader & Export ---

// Parses process.env once at startup and returns typed configuration.

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error(
      'Invalid environment configuration:',
      parsed.error.flatten().fieldErrors,
    );
    throw new Error('Invalid environment configuration');
  }

  return {
    ...parsed.data,
    JWT_ACCESS_SECRET: parsed.data.JWT_ACCESS_SECRET ?? DEV_ACCESS_SECRET,
    JWT_REFRESH_SECRET: parsed.data.JWT_REFRESH_SECRET ?? DEV_REFRESH_SECRET,
  };
}

export const env = loadEnv();
