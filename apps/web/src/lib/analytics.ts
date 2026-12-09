// Lightweight Google Analytics 4 (GA4) e-commerce event helpers for SEVEN WEAR.
// Safely no-ops when GA4 is not configured or window.gtag is unavailable.

'use client';

// --- Types ---

interface AnalyticsItem {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price: number;
  quantity: number;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// --- Core Dispatcher ---

function sendGaEvent(eventName: string, params: Record<string, unknown>): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', eventName, params);
}

// --- E-Commerce Events ---

export function trackViewItem(params: {
  id: string;
  title: string;
  category: string;
  price: number;
}): void {
  sendGaEvent('view_item', {
    currency: 'BDT',
    value: params.price,
    items: [
      {
        item_id: params.id,
        item_name: params.title,
        item_category: params.category,
        price: params.price,
        quantity: 1,
      },
    ],
  });
}

export function trackAddToCart(params: {
  id: string;
  title: string;
  variant?: string;
  price: number;
  quantity: number;
}): void {
  sendGaEvent('add_to_cart', {
    currency: 'BDT',
    value: params.price * params.quantity,
    items: [
      {
        item_id: params.id,
        item_name: params.title,
        item_variant: params.variant,
        price: params.price,
        quantity: params.quantity,
      },
    ],
  });
}

export function trackBeginCheckout(params: {
  value: number;
  items: AnalyticsItem[];
}): void {
  sendGaEvent('begin_checkout', {
    currency: 'BDT',
    value: params.value,
    items: params.items,
  });
}

export function trackPurchase(params: {
  transactionId: string;
  value: number;
  shipping: number;
  items: AnalyticsItem[];
}): void {
  sendGaEvent('purchase', {
    transaction_id: params.transactionId,
    currency: 'BDT',
    value: params.value,
    shipping: params.shipping,
    items: params.items,
  });
}
