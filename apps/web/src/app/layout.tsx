// Root Next.js App Router layout for SHOKH.
// Loads Inter & JetBrains Mono fonts and mounts global storefront providers and shell.

import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { StorefrontProviders } from '@/components/layout/StorefrontProviders';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import './globals.css';

// --- Typography ---

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

// --- Metadata ---

export const metadata: Metadata = {
  title: 'SEVEN WEAR — Minimalist Watches, Glasses, T-Shirts & Gifts',
  description:
    'Minimalist luxury essentials crafted for Bangladesh. Nationwide Cash on Delivery.',
};

// --- Root Layout ---

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-bg-primary font-sans text-text-primary antialiased">
        <StorefrontProviders>
          <StorefrontShell>{children}</StorefrontShell>
        </StorefrontProviders>
      </body>
    </html>
  );
}
