/**
 * Zod request validation middleware for body, query, and route parameters.
 * Rejects malformed inputs with 400 Bad Request and structured field errors.
 */

import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { BadRequestError } from '../utils/http-error';

/**
 * Validates `req.body` against a Zod schema and replaces it with parsed data.
 */
export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new BadRequestError(
          'Validation failed',
          parsed.error.flatten().fieldErrors,
        ),
      );
      return;
    }
    req.body = parsed.data;
    next();
  };
}

/**
 * Validates `req.query` against a Zod schema and attaches parsed values.
 */
export function validateQuery<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      next(
        new BadRequestError(
          'Invalid query parameters',
          parsed.error.flatten().fieldErrors,
        ),
      );
      return;
    }
    req.query = parsed.data as Request['query'];
    next();
  };
}

/**
 * Validates `req.params` against a Zod schema.
 */
export function validateParams<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.params);
    if (!parsed.success) {
      next(
        new BadRequestError(
          'Invalid route parameters',
          parsed.error.flatten().fieldErrors,
        ),
      );
      return;
    }
    req.params = parsed.data as Request['params'];
    next();
  };
}
