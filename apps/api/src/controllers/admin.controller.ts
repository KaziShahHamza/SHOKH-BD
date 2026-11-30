// Express HTTP controller for public store settings and admin analytics/config.
// Delegates aggregation queries and settings persistence to AdminService.

import type { NextFunction, Request, Response } from 'express';
import { adminService } from '../services/admin.service';

// --- Public Storefront Settings ---

export async function getPublicSettingsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const settings = await adminService.getPublicSettings();
    res.status(200).json({ settings });
  } catch (error) {
    next(error);
  }
}

// --- Admin Analytics & Settings ---

export async function getAdminAnalyticsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const now = new Date();
    const defaultFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const fromDate = req.query.fromDate
      ? new Date(String(req.query.fromDate))
      : defaultFrom;
    const toDate = req.query.toDate ? new Date(String(req.query.toDate)) : now;
    const granularity = req.query.granularity === 'month' ? 'month' : 'day';

    const analytics = await adminService.getAnalyticsDashboard(
      fromDate,
      toDate,
      granularity,
    );
    res.status(200).json(analytics);
  } catch (error) {
    next(error);
  }
}

export async function getAdminSettingsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const settings = await adminService.getAdminSettings();
    res.status(200).json({ settings });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminSettingsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const settings = await adminService.updateAdminSettings(req.body);
    res.status(200).json({ settings });
  } catch (error) {
    next(error);
  }
}

// --- Admin COD Phone Flags ---

export async function listPhoneFlagsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const flags = await adminService.listPhoneFlags();
    res.status(200).json({ flags });
  } catch (error) {
    next(error);
  }
}

export async function upsertPhoneFlagHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const flag = await adminService.upsertPhoneFlag({
      phone: req.body.phone,
      isFlagged: req.body.isFlagged,
      reason: req.body.reason,
      updatedBy: req.user!.id,
    });
    res.status(200).json({ flag });
  } catch (error) {
    next(error);
  }
}
