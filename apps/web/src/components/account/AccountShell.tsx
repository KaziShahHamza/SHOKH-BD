// Protected customer account shell with sidebar/tab navigation.
// Redirects unauthenticated visitors to /login?next=<pathname>.

'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';

// --- Navigation Items ---

const ACCOUNT_NAV = [
  { href: '/account/orders', label: 'My Orders' },
  { href: '/account/addresses', label: 'Saved BD Addresses' },
  { href: '/account/profile', label: 'Profile & Password' },
];

// --- Component ---

export function AccountShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(
        `/login?next=${encodeURIComponent(pathname || '/account/orders')}`,
      );
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-xs bg-bg-surface" />
      </div>
    );
  }

  const handleSignOut = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-8 border-b border-border-subtle pb-5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
          ACCOUNT · {user?.email}
        </p>
        <h1 className="mt-1.5 text-2xl font-medium tracking-[-0.4px] text-text-primary sm:text-[30px]">
          {title}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar / Mobile Tabs */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Account sections"
            className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1.5 lg:pb-0"
          >
            {ACCOUNT_NAV.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-xs border px-4 py-2.5 text-[13px] transition-colors ${
                    isActive
                      ? 'border-accent-gold bg-bg-inverse font-medium text-text-inverse'
                      : 'border-border-subtle bg-bg-card text-text-primary hover:bg-bg-surface'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleSignOut}
              className="shrink-0 rounded-xs border border-border-subtle bg-bg-card px-4 py-2.5 text-left text-[13px] font-medium text-semantic-danger transition-colors hover:bg-semantic-dangerBg"
            >
              Sign Out
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
