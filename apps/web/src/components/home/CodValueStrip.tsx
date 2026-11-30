// 4-column COD & Bangladesh delivery value proposition strip.
// Displays live Dhaka / Outside Dhaka rates from StoreSettingsContext.

'use client';

import { LuxeReveal } from '@/components/motion/LuxeMotion';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { formatBdt } from '@/lib/format';

// --- Component ---

export function CodValueStrip() {
  const { insideDhakaFee, outsideDhakaFee } = useStoreSettings();

  const items = [
    {
      title: 'All-Bangladesh Delivery',
      subtitle: `Inside Dhaka ${formatBdt(insideDhakaFee)} · Outside ${formatBdt(outsideDhakaFee)}`,
    },
    {
      title: 'Cash on Delivery (COD)',
      subtitle: 'Pay when your parcel arrives',
    },
    {
      title: 'Quality Checked',
      subtitle: 'Inspected before dispatch',
    },
    {
      title: '7-Day Easy Exchange',
      subtitle: 'Hassle-free size & defect swap',
    },
  ];

  return (
    <LuxeReveal>
      <section className="mx-auto max-w-container px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
        <div className="grid grid-cols-1 divide-y divide-border-subtle rounded-xs border border-border-subtle bg-bg-card sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.title} className="px-6 py-6 text-center">
              <p className="text-sm font-medium text-text-primary">
                {item.title}
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      </section>
    </LuxeReveal>
  );
}
