// Public store settings context (shipping fees, free threshold, announcement).
// Fetches GET /settings on mount and falls back to shared defaults.

'use client';

import { DEFAULT_STORE_SETTINGS } from '@shokh/shared';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { api } from '@/lib/api';

// --- Types & Defaults ---

export interface PublicStoreSettings {
  insideDhakaFee: number;
  outsideDhakaFee: number;
  freeShippingThreshold: number | null;
  announcementText: string;
}

const FALLBACK_SETTINGS: PublicStoreSettings = {
  insideDhakaFee: DEFAULT_STORE_SETTINGS.insideDhakaFee,
  outsideDhakaFee: DEFAULT_STORE_SETTINGS.outsideDhakaFee,
  freeShippingThreshold: DEFAULT_STORE_SETTINGS.freeShippingThreshold,
  announcementText: DEFAULT_STORE_SETTINGS.announcementText,
};

const StoreSettingsContext =
  createContext<PublicStoreSettings>(FALLBACK_SETTINGS);

// --- Provider ---

export function StoreSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] =
    useState<PublicStoreSettings>(FALLBACK_SETTINGS);

  useEffect(() => {
    let active = true;

    api
      .get<{ settings: PublicStoreSettings }>('/settings')
      .then((data) => {
        if (active && data?.settings) {
          setSettings({
            insideDhakaFee:
              data.settings.insideDhakaFee ?? FALLBACK_SETTINGS.insideDhakaFee,
            outsideDhakaFee:
              data.settings.outsideDhakaFee ??
              FALLBACK_SETTINGS.outsideDhakaFee,
            freeShippingThreshold:
              data.settings.freeShippingThreshold ??
              FALLBACK_SETTINGS.freeShippingThreshold,
            announcementText:
              data.settings.announcementText ||
              FALLBACK_SETTINGS.announcementText,
          });
        }
      })
      .catch(() => {
        // Keep shared fallback defaults if API is unavailable.
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <StoreSettingsContext.Provider value={settings}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

// --- Hook ---

export function useStoreSettings(): PublicStoreSettings {
  return useContext(StoreSettingsContext);
}
