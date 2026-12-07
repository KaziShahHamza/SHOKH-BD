// Non-blocking transactional email dispatcher for orders and password resets.
// Catches and logs provider errors so email latency never fails valid requests.

import type { Order } from '@shokh/shared';
import { env } from '../config/env';
import {
  buildNewOrderAlertAdminEmail,
  buildOrderConfirmationCustomerEmail,
  buildOrderStatusUpdateEmail,
  buildPasswordResetEmail,
  emailProvider,
  type EmailMessage,
  type IEmailProvider,
} from '../providers/email';
import { type IOrderRepository, orderRepository } from '../repositories';

// Service dispatching customer and admin transactional emails asynchronously.
export class NotificationService {
  constructor(
    private readonly provider: IEmailProvider = emailProvider,
    private readonly orders: IOrderRepository = orderRepository,
  ) {}

  private async safeSend(label: string, message: EmailMessage): Promise<void> {
    try {
      await this.provider.send(message);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error(`[shokh-email] Failed (${label}):`, msg);
    }
  }

  // --- Order Notifications ---

  notifyOrderPlaced(order: Order): void {
    if (order.customer.email) {
      const customerEmail = buildOrderConfirmationCustomerEmail(order);
      void this.safeSend('order-confirmation-customer', {
        to: order.customer.email,
        ...customerEmail,
      });
    }

    void this.orders
      .getStoreSettings()
      .then((settings) => settings.adminOrderEmail || env.ADMIN_ORDER_EMAIL)
      .then((adminEmail) => {
        if (!adminEmail) return;
        const recipients = adminEmail
          .split(',')
          .map((e) => e.trim())
          .filter(Boolean);
        if (recipients.length === 0) return;
        const adminMsg = buildNewOrderAlertAdminEmail(order);
        return Promise.all(
          recipients.map((to) =>
            this.safeSend('new-order-alert-admin', {
              to,
              ...adminMsg,
            }),
          ),
        );
      })
      .catch((error: unknown) => {
        const msg = error instanceof Error ? error.message : String(error);
        console.error('[shokh-email] Failed to resolve admin email:', msg);
      });
  }

  notifyOrderStatusUpdated(order: Order): void {
    if (!order.customer.email) {
      return;
    }
    const statusMsg = buildOrderStatusUpdateEmail(order);
    void this.safeSend('order-status-update', {
      to: order.customer.email,
      ...statusMsg,
    });
  }

  // --- Auth Notifications ---

  notifyPasswordReset(email: string, name: string, resetToken: string): void {
    const resetUrl = `${env.WEB_ORIGIN}/reset-password?token=${encodeURIComponent(resetToken)}`;
    const msg = buildPasswordResetEmail(
      name,
      resetUrl,
      env.RESET_PASSWORD_TOKEN_TTL_MINUTES,
    );
    void this.safeSend('password-reset', {
      to: email,
      ...msg,
    });
  }
}

export const notificationService = new NotificationService();
