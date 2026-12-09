// Express HTTP controller for admin Steadfast courier booking, sync, and webhooks.
// Delegates provider orchestration and status updates to CourierService.

import type { NextFunction, Request, Response } from 'express';
import { courierService } from '../services/courier.service';

// --- Admin Courier Handlers ---

export async function bookOrderSteadfastHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const order = await courierService.bookOrderWithSteadfast(
      String(req.params.id),
      req.user!.id,
    );
    res.status(200).json({ order });
  } catch (error) {
    next(error);
  }
}

export async function syncOrderCourierStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const order = await courierService.syncOrderCourierStatus(
      String(req.params.id),
      req.user!.id,
    );
    res.status(200).json({ order });
  } catch (error) {
    next(error);
  }
}

// --- Courier Webhook Handler ---

export async function steadfastWebhookHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await courierService.handleSteadfastWebhook(
      req.body ?? {},
      req.headers.authorization,
    );
    res.status(200).json({ status: 'success', ...result });
  } catch (error) {
    next(error);
  }
}
