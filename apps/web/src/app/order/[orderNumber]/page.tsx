// Dynamic Order Confirmation & Status page (/order/[orderNumber]).
// Wraps OrderConfirmationView in Suspense to read search params cleanly.

import { Suspense } from 'react';
import { OrderConfirmationView } from '@/components/order/OrderConfirmationView';

// --- Page ---

interface OrderPageProps {
  params: Promise<{ orderNumber: string }>;
}

export default async function OrderPage({ params }: OrderPageProps) {
  const { orderNumber } = await params;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-14 text-xs text-text-muted sm:px-6">
          Loading order details...
        </div>
      }
    >
      <OrderConfirmationView orderNumber={decodeURIComponent(orderNumber)} />
    </Suspense>
  );
}
