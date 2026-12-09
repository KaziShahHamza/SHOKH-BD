// Express HTTP controller for guest/user COD checkout, tracking, and admin orders.
// Delegates pricing, atomic stock checks, and status transitions to OrderService.

import type { NextFunction, Request, Response } from 'express';
import type { OrderStatus, PaymentStatus } from '@shokh/shared';
import { orderService } from '../services/order.service';

// --- Storefront & Customer Order Handlers ---

export async function createOrderHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const order = await orderService.placeOrder(req.body, req.user?.id);
    res.status(201).json({ order });
  } catch (error) {
    next(error);
  }
}

export async function trackOrderHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const source = req.method === 'GET' ? req.query : req.body;
    const order = await orderService.trackOrder(
      String(source.orderNumber),
      String(source.phone),
    );
    res.status(200).json({ order });
  } catch (error) {
    next(error);
  }
}

export async function listMyOrdersHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const result = await orderService.listMyOrders(req.user!.id, page, limit);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMyOrderByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const order = await orderService.getMyOrderById(
      String(req.params.id),
      req.user!.id,
    );
    res.status(200).json({ order });
  } catch (error) {
    next(error);
  }
}

// --- Admin Order Management Handlers ---

export async function listAdminOrdersHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const result = await orderService.listAdminOrders(
      {
        orderStatus: req.query.orderStatus as OrderStatus | undefined,
        paymentStatus: req.query.paymentStatus as PaymentStatus | undefined,
        search: req.query.search ? String(req.query.search) : undefined,
        fromDate: req.query.fromDate
          ? new Date(String(req.query.fromDate))
          : undefined,
        toDate: req.query.toDate
          ? new Date(String(req.query.toDate))
          : undefined,
      },
      page,
      limit,
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrderByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const order = await orderService.getAdminOrderById(String(req.params.id));
    res.status(200).json({ order });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminOrderStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const order = await orderService.updateAdminOrderStatus(
      String(req.params.id),
      req.body,
      req.user!.id,
    );
    res.status(200).json({ order });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminOrderHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await orderService.deleteAdminOrder(String(req.params.id));
    res.status(200).json({ deleted: true });
  } catch (error) {
    next(error);
  }
}
