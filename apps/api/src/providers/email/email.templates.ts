// HTML and plain-text transactional email templates in SEVEN WEAR Minimal Luxe style.
// Escapes all dynamic customer and order values to prevent HTML injection.

import type { Order } from '@shokh/shared';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLayout(title: string, bodyHtml: string): string {
  return [
    '<div style="background:#F8F9FA;padding:32px 16px;font-family:Arial,sans-serif;color:#1F1F1F;">',
    '<div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DCE0E6;padding:28px;">',
    '<div style="letter-spacing:0.22em;font-weight:700;font-size:18px;border-bottom:1px solid #DCE0E6;padding-bottom:16px;margin-bottom:20px;">SEVEN WEAR</div>',
    `<h2 style="margin:0 0 12px;font-size:18px;font-weight:600;">${escapeHtml(title)}</h2>`,
    bodyHtml,
    '<p style="margin-top:24px;padding-top:16px;border-top:1px solid #DCE0E6;font-size:12px;color:#6E7C7C;">SEVEN WEAR • Cash on Delivery across Bangladesh</p>',
    '</div>',
    '</div>',
  ].join('');
}

function buildOrderItemsRows(order: Order): string {
  return order.items
    .map(
      (item) =>
        `<tr><td style="padding:6px 0;font-size:14px;">${escapeHtml(item.title)} (${escapeHtml(item.sku)}) × ${item.quantity}</td>` +
        `<td style="padding:6px 0;font-size:14px;text-align:right;">৳${item.unitPrice * item.quantity}</td></tr>`,
    )
    .join('');
}

// --- Customer & Admin Order Templates ---

export function buildOrderConfirmationCustomerEmail(order: Order) {
  const rows = buildOrderItemsRows(order);
  const html = wrapLayout(
    `Order Confirmed — ${order.orderNumber}`,
    `<p style="font-size:14px;line-height:1.6;">Hi ${escapeHtml(order.customer.name)}, thank you for shopping with SEVEN WEAR. Your Cash on Delivery order has been received.</p>` +
      `<table style="width:100%;border-collapse:collapse;margin:16px 0;border-top:1px solid #DCE0E6;border-bottom:1px solid #DCE0E6;">${rows}</table>` +
      `<p style="font-size:14px;margin:4px 0;">Delivery Fee: <strong>৳${order.deliveryFee}</strong></p>` +
      `<p style="font-size:15px;margin:6px 0;">Total Payable (COD): <strong>৳${order.total}</strong></p>` +
      `<p style="font-size:13px;color:#6E7C7C;margin-top:12px;">Delivery to: ${escapeHtml(order.shippingAddress.addressLine)}, ${escapeHtml(order.shippingAddress.district)}, ${escapeHtml(order.shippingAddress.division)}</p>`,
  );

  return {
    subject: `SEVEN WEAR Order Confirmation — ${order.orderNumber}`,
    html,
    text: `Hi ${order.customer.name}, your SEVEN WEAR order ${order.orderNumber} (Total: ৳${order.total} COD) is confirmed.`,
  };
}

export function buildNewOrderAlertAdminEmail(order: Order) {
  const rows = buildOrderItemsRows(order);
  const html = wrapLayout(
    `New COD Order — ${order.orderNumber}`,
    `<p style="font-size:14px;margin:0 0 8px;">Customer: <strong>${escapeHtml(order.customer.name)}</strong> (${escapeHtml(order.customer.phone)})</p>` +
      `<p style="font-size:13px;color:#6E7C7C;margin:0 0 12px;">Address: ${escapeHtml(order.shippingAddress.addressLine)}, ${escapeHtml(order.shippingAddress.district)}, ${escapeHtml(order.shippingAddress.division)}</p>` +
      `<table style="width:100%;border-collapse:collapse;margin:12px 0;border-top:1px solid #DCE0E6;border-bottom:1px solid #DCE0E6;">${rows}</table>` +
      `<p style="font-size:15px;margin:6px 0;">Order Total: <strong>৳${order.total}</strong> (${order.paymentMethod})</p>`,
  );

  return {
    subject: `[SEVEN WEAR] New COD Order ${order.orderNumber} — ৳${order.total}`,
    html,
    text: `New COD order ${order.orderNumber} from ${order.customer.name} (${order.customer.phone}) for ৳${order.total}.`,
  };
}

export function buildOrderStatusUpdateEmail(order: Order) {
  const trackingLine = order.trackingCode
    ? `<p style="font-size:14px;margin:8px 0;">Tracking Code: <strong>${escapeHtml(order.trackingCode)}</strong></p>`
    : '';
  const html = wrapLayout(
    `Order ${order.orderNumber} — ${order.orderStatus}`,
    `<p style="font-size:14px;line-height:1.6;">Hi ${escapeHtml(order.customer.name)}, your order <strong>${escapeHtml(order.orderNumber)}</strong> status is now <strong>${escapeHtml(order.orderStatus)}</strong>.</p>` +
      trackingLine,
  );

  return {
    subject: `SEVEN WEAR Order ${order.orderNumber} Update: ${order.orderStatus}`,
    html,
    text: `Order ${order.orderNumber} status updated to ${order.orderStatus}.`,
  };
}

// --- Password Reset Template ---

export function buildPasswordResetEmail(
  name: string,
  resetUrl: string,
  ttlMinutes: number,
) {
  const safeUrl = escapeHtml(resetUrl);
  const html = wrapLayout(
    'Reset Your SEVEN WEAR Password',
    `<p style="font-size:14px;line-height:1.6;">Hi ${escapeHtml(name)}, click the button below to reset your password. This link expires in ${ttlMinutes} minutes.</p>` +
      `<p style="margin:20px 0;"><a href="${safeUrl}" style="display:inline-block;background:#1F1F1F;color:#FFFFFF;text-decoration:none;padding:12px 22px;font-size:14px;">Reset Password</a></p>` +
      `<p style="font-size:12px;color:#6E7C7C;">If you did not request this, you can safely ignore this email.</p>`,
  );

  return {
    subject: 'Reset your SEVEN WEAR password',
    html,
    text: `Reset your SEVEN WEAR password within ${ttlMinutes} minutes: ${resetUrl}`,
  };
}
