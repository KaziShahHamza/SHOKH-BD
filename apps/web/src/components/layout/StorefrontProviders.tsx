// Client-side context providers wrapper for SHOKH Next.js application.
// Composes AuthProvider, StoreSettingsProvider, and CartProvider.

'use client';

import type { ReactNode } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { StoreSettingsProvider } from '@/context/StoreSettingsContext';

// --- Component ---

export function StorefrontProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <StoreSettingsProvider>
        <CartProvider>{children}</CartProvider>
      </StoreSettingsProvider>
    </AuthProvider>
  );
}
