// Global storefront layout shell wrapping AnnouncementBar, Navbar, Footer, and CartDrawer.
// Skips storefront chrome on /admin routes so Milestone 1.4 can mount its own admin shell.

'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AnnouncementBar } from './AnnouncementBar';
import { CartDrawer } from './CartDrawer';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

// --- Component ---

export function StorefrontShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg-primary text-text-primary">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
