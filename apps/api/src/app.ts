// Configures and exports the Express application instance for SHOKH API.
// Includes security headers, strict CORS, JSON/cookie parsing, and API routes.

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import helmet from 'helmet';
import { PRODUCT_CATEGORIES } from '@shokh/shared';
import { connectDatabase, isDatabaseConnected } from './config/database';
import { env } from './config/env';
import {
  ConflictError,
  InsufficientStockError,
  InvalidReferenceError,
  NotFoundError,
} from './repositories';
import {
  createAdminConfigRouter,
  createPublicSettingsRouter,
} from './routes/admin.routes';
import { createAuthRouter } from './routes/auth.routes';
import {
  createAdminOrderRouter,
  createPublicOrderRouter,
} from './routes/order.routes';
import {
  createAdminProductRouter,
  createPublicProductRouter,
} from './routes/product.routes';
import { createWebhookRouter } from './routes/webhook.routes';
import { AppError } from './utils/http-error';

// Ensures a MongoDB connection is established before DB-backed routes execute.
async function ensureDatabase(
  _req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!isDatabaseConnected() && env.MONGODB_URI) {
      await connectDatabase();
    }
    next();
  } catch (error) {
    next(error);
  }
}

// Creates and configures the Express app without binding a port
// so it can run both locally and as a Vercel serverless handler.
export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.WEB_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Health check endpoint used by monitoring and Vercel deployments.
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'shokh-api',
      dbConnected: isDatabaseConnected(),
      categories: PRODUCT_CATEGORIES,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', ensureDatabase, createAuthRouter());
  app.use('/api/products', ensureDatabase, createPublicProductRouter());
  app.use('/api/orders', ensureDatabase, createPublicOrderRouter());
  app.use('/api/settings', ensureDatabase, createPublicSettingsRouter());
  app.use('/api/admin/orders', ensureDatabase, createAdminOrderRouter());
  app.use('/api/admin', ensureDatabase, createAdminConfigRouter());
  app.use('/api/admin', ensureDatabase, createAdminProductRouter());
  app.use('/api/webhooks', ensureDatabase, createWebhookRouter());

  // Fallback 404 handler for unmatched API routes.
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not Found' });
  });

  // Centralized error handler preventing internal stack leaks in production.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        error: err.message,
        code: err.code,
        ...(err.details !== undefined ? { details: err.details } : {}),
      });
      return;
    }

    if (err instanceof InvalidReferenceError) {
      res.status(400).json({ error: err.message, code: 'INVALID_REFERENCE' });
      return;
    }

    if (err instanceof NotFoundError) {
      res.status(404).json({ error: err.message, code: 'NOT_FOUND' });
      return;
    }

    if (err instanceof ConflictError || err instanceof InsufficientStockError) {
      res.status(409).json({ error: err.message, code: 'CONFLICT' });
      return;
    }

    console.error('[API Error]', err.message);
    res.status(500).json({
      error:
        env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    });
  });

  return app;
}

export const app = createApp();
