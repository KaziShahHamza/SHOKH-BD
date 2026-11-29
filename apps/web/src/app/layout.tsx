/**
 * Root Next.js App Router layout for SHOKH.
 * Loads Inter & JetBrains Mono fonts and applies Minimal Luxe canvas defaults.
 */
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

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

export const metadata: Metadata = {
  title: 'SHOKH — Minimalist Watches, Glasses, T-Shirts & Gifts',
  description:
    'Minimalist luxury essentials crafted for Bangladesh. Nationwide Cash on Delivery.',
};

/**
 * Wraps all storefront and admin pages with typography variables and base canvas styles.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-bg-primary font-sans text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
