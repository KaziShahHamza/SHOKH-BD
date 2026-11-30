// Express HTTP controller for public catalog and admin product/media endpoints.
// Delegates business logic to ProductService and media-validation helpers.

import type { NextFunction, Request, Response } from 'express';
import type { ProductQueryInput, ProductStatus } from '@shokh/shared';
import { productService } from '../services/product.service';
import { createCloudinaryUploadSignature } from '../utils/media-validation';

// --- Public Catalog Handlers ---

export async function listPublicProductsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await productService.listPublicProducts(
      req.query as unknown as ProductQueryInput,
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getPublicProductBySlugHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const product = await productService.getPublicProductBySlug(
      String(req.params.slug),
    );
    res.status(200).json({ product });
  } catch (error) {
    next(error);
  }
}

// --- Admin Product CRUD Handlers ---

export async function listAdminProductsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await productService.listAdminProducts(
      req.query as unknown as ProductQueryInput & { status?: ProductStatus },
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getAdminProductByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const product = await productService.getAdminProductById(
      String(req.params.id),
    );
    res.status(200).json({ product });
  } catch (error) {
    next(error);
  }
}

export async function createProductHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const product = await productService.createProduct(req.body, req.user?.id);
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
}

export async function updateProductHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const product = await productService.updateProduct(
      String(req.params.id),
      req.body,
    );
    res.status(200).json({ product });
  } catch (error) {
    next(error);
  }
}

export async function deleteProductHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await productService.deleteProduct(String(req.params.id));
    res.status(200).json({ ok: true });
  } catch (error) {
    next(error);
  }
}

// --- Admin Variant, Stock & Media Handlers ---

export async function addVariantHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const variant = await productService.addVariant(
      String(req.params.id),
      req.body,
      req.user?.id,
    );
    res.status(201).json({ variant });
  } catch (error) {
    next(error);
  }
}

export async function updateVariantHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const variant = await productService.updateVariant(
      String(req.params.variantId),
      req.body,
      req.user?.id,
    );
    res.status(200).json({ variant });
  } catch (error) {
    next(error);
  }
}

export async function adjustVariantStockHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const variant = await productService.adjustVariantStock(
      String(req.params.variantId),
      req.body.delta,
      req.body.reason,
      req.user?.id,
    );
    res.status(200).json({ variant });
  } catch (error) {
    next(error);
  }
}

export async function deleteVariantHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await productService.deleteVariant(String(req.params.variantId));
    res.status(200).json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function listStockMovementsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 50;
    const movements = await productService.listStockMovements(
      String(req.params.id),
      limit,
    );
    res.status(200).json({ movements });
  } catch (error) {
    next(error);
  }
}

export async function cloudinarySignatureHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const payload = createCloudinaryUploadSignature(req.body.folder);
    res.status(200).json(payload);
  } catch (error) {
    next(error);
  }
}
