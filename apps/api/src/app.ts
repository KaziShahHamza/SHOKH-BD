/**
 * Configures and exports the Express application instance for SHOKH API.
 * Includes security headers, strict CORS, JSON/cookie parsing, and health check routes.
 */
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { PRODUCT_CATEGORIES } from '@shokh/shared';
import { env } from './config/env';

/**
 * Creates and configures the Express app without binding a port
 * so it can run both locally and as a Vercel serverless handler.
 */
export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.WEB_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  /** Health check endpoint used by monitoring and Vercel deployments. */
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'shokh-api',
      categories: PRODUCT_CATEGORIES,
      timestamp: new Date().toISOString(),
    });
  });

  /** Fallback 404 handler for unmatched API routes. */
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not Found' });
  });

  /** Centralized error handler preventing internal stack leaks in production. */
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[API Error]', err.message);
    res.status(500).json({
      error: env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    });
  });

  return app;
}

export const app = createApp();
