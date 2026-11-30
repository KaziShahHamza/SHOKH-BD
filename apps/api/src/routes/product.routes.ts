// Express routers for public storefront catalog and admin product/media APIs.
// Enforces Zod validation and requireAuth + requireAdmin RBAC on admin routes.

import { Router } from 'express';
import {
  createProductSchema,
  PRODUCT_STATUSES,
  productQuerySchema,
  productVariantInputSchema,
  updateProductSchema,
} from '@shokh/shared';
import { z } from 'zod';
import {
  addVariantHandler,
  adjustVariantStockHandler,
  cloudinarySignatureHandler,
  createProductHandler,
  deleteProductHandler,
  deleteVariantHandler,
  getAdminProductByIdHandler,
  getPublicProductBySlugHandler,
  listAdminProductsHandler,
  listPublicProductsHandler,
  listStockMovementsHandler,
  updateProductHandler,
  updateVariantHandler,
} from '../controllers/product.controller';
import { requireAdmin, requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';

// --- Local Request Schemas ---

const adminProductQuerySchema = productQuerySchema.extend({
  status: z.enum(PRODUCT_STATUSES).optional(),
});

const stockAdjustSchema = z.object({
  delta: z
    .number()
    .int()
    .refine((val) => val !== 0, 'Delta cannot be zero'),
  reason: z.enum(['ADMIN_RESTOCK', 'ADMIN_ADJUSTMENT']),
});

const cloudinarySignatureSchema = z.object({
  folder: z.string().trim().min(1).max(120).optional(),
});

// --- Public Catalog Router ---

export function createPublicProductRouter(): Router {
  const router = Router();

  router.get('/', validateQuery(productQuerySchema), listPublicProductsHandler);
  router.get('/:slug', getPublicProductBySlugHandler);

  return router;
}

// --- Admin Catalog & Media Router ---

export function createAdminProductRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireAdmin);

  router.get(
    '/products',
    validateQuery(adminProductQuerySchema),
    listAdminProductsHandler,
  );
  router.get('/products/:id', getAdminProductByIdHandler);
  router.post(
    '/products',
    validateBody(createProductSchema),
    createProductHandler,
  );
  router.patch(
    '/products/:id',
    validateBody(updateProductSchema),
    updateProductHandler,
  );
  router.delete('/products/:id', deleteProductHandler);

  router.post(
    '/products/:id/variants',
    validateBody(productVariantInputSchema),
    addVariantHandler,
  );
  router.patch(
    '/variants/:variantId',
    validateBody(productVariantInputSchema.partial()),
    updateVariantHandler,
  );
  router.post(
    '/variants/:variantId/stock',
    validateBody(stockAdjustSchema),
    adjustVariantStockHandler,
  );
  router.delete('/variants/:variantId', deleteVariantHandler);
  router.get('/products/:id/stock-movements', listStockMovementsHandler);

  router.post(
    '/media/cloudinary-signature',
    validateBody(cloudinarySignatureSchema),
    cloudinarySignatureHandler,
  );

  return router;
}
