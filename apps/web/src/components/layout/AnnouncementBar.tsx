// Top announcement bar for SHOKH storefront.
// Displays nationwide Bangladesh delivery and free-shipping messaging.

'use client';

import { useStoreSettings } from '@/context/StoreSettingsContext';

// --- Component ---

export function AnnouncementBar() {
  const { announcementText } = useStoreSettings();

  return (
    <div className="bg-bg-inverse text-text-inverse">
      <div className="mx-auto flex h-8 max-w-container items-center justify-center px-4 sm:h-9 sm:px-6">
        <p className="truncate text-center text-[10px] font-medium uppercase tracking-[0.08em] sm:text-[11px] sm:tracking-[0.12em]">
          {announcementText}
        </p>
      </div>
    </div>
  );
}
