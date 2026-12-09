// Protected Admin Console layout shell with desktop sidebar and mobile drawer.
// Enforces ADMIN role guard, redirecting guests to /login and blocking CUSTOMER users.

'use client';

import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';

// --- Navigation Config ---

const ADMIN_NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard Overview', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products & Stock', icon: Package },
  { href: '/admin/orders', label: 'Orders (COD Pipeline)', icon: ShoppingBag },
  { href: '/admin/customers', label: 'Customers & COD Risk', icon: Users },
  {
    href: '/admin/settings',
    label: 'Store & Delivery Settings',
    icon: Settings,
  },
];

// --- Component ---

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, isAdmin, logout } = useAuth();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname || '/admin')}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary p-6">
        <div className="h-10 w-48 animate-pulse rounded-xs bg-bg-surface" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary p-6">
        <div className="max-w-md rounded-xs border border-border-subtle bg-bg-card p-8 text-center">
          <p className="font-mono text-[11px] uppercase tracking-wider text-semantic-danger">
            403 · ACCESS DENIED
          </p>
          <h1 className="mt-2 text-xl font-medium text-text-primary">
            Admin Access Required
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            Signed in as <span className="font-medium">{user?.email}</span>.
            Only administrator accounts can access the SEVEN WEAR Admin Console.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const handleSignOut = async () => {
    await logout();
    router.push('/');
  };

  const renderSidebarLinks = (onItemClick?: () => void) => (
    <nav aria-label="Admin navigation" className="space-y-1.5 px-4 py-5">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === '/admin'
            ? pathname === '/admin'
            : pathname?.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={`flex items-center gap-3 rounded-xs border px-3.5 py-2.5 text-[13px] transition-colors ${
              isActive
                ? 'border-accent-gold bg-bg-card font-semibold text-text-primary'
                : 'border-transparent text-border-strong hover:bg-white/5 hover:text-text-inverse'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-bg-primary text-text-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between bg-bg-inverse text-text-inverse lg:flex print:hidden">
        <div>
          <div className="border-b border-[#2A2A2A] px-6 py-5">
            <Link
              href="/admin"
              className="block text-xl font-semibold tracking-[1.6px] text-text-inverse"
            >
              SEVEN WEAR
            </Link>
            <span className="font-mono text-[10px] font-semibold tracking-wider text-accent-gold">
              ADMIN CONSOLE
            </span>
          </div>
          {renderSidebarLinks()}
        </div>

        <div className="space-y-2 border-t border-[#2A2A2A] px-6 py-5 text-xs text-text-muted">
          <Link
            href="/"
            className="flex items-center gap-2 transition-colors hover:text-text-inverse"
          >
            <Store className="h-3.5 w-3.5" />
            <span>View Live Store ↗</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 transition-colors hover:text-semantic-danger"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setIsMobileNavOpen(false)}
            className="fixed inset-0 bg-bg-inverse/40"
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 flex w-64 flex-col justify-between bg-bg-inverse text-text-inverse shadow-drawer">
            <div>
              <div className="flex items-center justify-between border-b border-[#2A2A2A] px-5 py-4">
                <div>
                  <span className="block text-lg font-semibold tracking-[1.5px]">
                    SEVEN WEAR
                  </span>
                  <span className="font-mono text-[10px] text-accent-gold">
                    ADMIN CONSOLE
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(false)}
                  aria-label="Close admin menu"
                  className="rounded-xs p-1 text-text-muted hover:text-text-inverse"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderSidebarLinks(() => setIsMobileNavOpen(false))}
            </div>
            <div className="space-y-2 border-t border-[#2A2A2A] px-5 py-4 text-xs text-text-muted">
              <Link href="/" className="block hover:text-text-inverse">
                View Live Store ↗
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="block hover:text-semantic-danger"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border-subtle bg-bg-card px-4 sm:px-6 lg:px-8 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center rounded-xs border border-border-subtle text-text-primary lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs uppercase tracking-wider text-text-secondary">
              {user?.name} · ADMIN
            </span>
          </div>

          <Link
            href="/admin/products"
            className="inline-flex h-9 items-center justify-center rounded-xs bg-accent-gold px-4 text-xs font-semibold text-text-primary transition-colors hover:bg-accent-goldHover"
          >
            + Add Product
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">{children}</main>
      </div>
    </div>
  );
}
