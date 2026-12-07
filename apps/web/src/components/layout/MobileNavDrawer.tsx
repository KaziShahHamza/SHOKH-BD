// Slide-over mobile navigation and account drawer (320px width).
// Matches Figma 00b mobile drawer specs for both guest and authenticated users.

'use client';

import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@shokh/shared';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/context/AuthContext';

// --- Props ---

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// --- Component ---

export function MobileNavDrawer({ isOpen, onClose }: MobileNavDrawerProps) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    onClose();
    router.push(
      trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop',
    );
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const handleSignOut = async () => {
    onClose();
    await logout();
  };

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-bg-inverse/35"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col border-r border-bg-inverse bg-bg-card shadow-drawer"
          >
            <div className="flex h-14 items-center justify-between border-b border-border-subtle px-6">
              <Link
                href="/"
                onClick={onClose}
                className="text-lg font-semibold tracking-[1.6px] text-text-primary"
              >
                SEVEN WEAR
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-8 w-8 items-center justify-center rounded-xs text-text-primary hover:bg-bg-surface"
              >
                <X className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <form onSubmit={handleSearchSubmit} className="relative mb-6">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                  strokeWidth={1.6}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search watches, glasses, tees..."
                  aria-label="Search products"
                  className="h-10 w-full rounded-xs border border-border-strong bg-bg-primary pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-gold focus:outline-none"
                />
              </form>

              <p className="mb-3 text-[10px] font-medium uppercase tracking-[1px] text-text-muted">
                SHOP CATEGORIES
              </p>
              <nav className="space-y-3">
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="block text-[15px] font-medium text-text-primary"
                >
                  All Products
                </Link>
                {PRODUCT_CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    href={`/category/${category}`}
                    onClick={onClose}
                    className="block text-[15px] font-medium text-text-primary"
                  >
                    {CATEGORY_LABELS[category]}
                  </Link>
                ))}
              </nav>

              <div className="my-6 border-t border-border-subtle" />

              <p className="mb-3 text-[10px] font-medium uppercase tracking-[1px] text-text-muted">
                ACCOUNT &amp; TRACKING
              </p>

              {!isAuthenticated ? (
                <div className="space-y-3">
                  <Link
                    href="/login"
                    onClick={onClose}
                    className="flex h-10 w-full items-center justify-center rounded-xs bg-accent-primary text-[13px] font-medium text-text-inverse"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={onClose}
                    className="flex h-10 w-full items-center justify-center rounded-xs border border-bg-inverse bg-bg-card text-[13px] font-medium text-text-primary"
                  >
                    Create Account
                  </Link>
                  <Link
                    href="/track-order"
                    onClick={onClose}
                    className="block pt-2 text-[14px] font-medium text-text-primary"
                  >
                    Track Guest Order →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xs bg-bg-surface p-3">
                    <p className="truncate text-[13px] font-semibold text-text-primary">
                      {user?.name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-text-secondary">
                      {user?.phone || user?.email}
                    </p>
                  </div>
                  <Link
                    href="/account/orders"
                    onClick={onClose}
                    className="block py-1 text-[14px] font-medium text-text-primary"
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/account/addresses"
                    onClick={onClose}
                    className="block py-1 text-[14px] text-text-primary"
                  >
                    Saved BD Addresses
                  </Link>
                  <Link
                    href="/account/profile"
                    onClick={onClose}
                    className="block py-1 text-[14px] text-text-primary"
                  >
                    Profile &amp; Password
                  </Link>
                  <Link
                    href="/track-order"
                    onClick={onClose}
                    className="block py-1 text-[14px] text-text-primary"
                  >
                    Track an Order
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={onClose}
                      className="flex items-center justify-between py-1 text-[14px] font-medium text-text-primary"
                    >
                      <span>Admin Console</span>
                      <span className="rounded-xs bg-accent-gold px-2 py-0.5 font-mono text-[9px] font-bold text-text-primary">
                        ADMIN
                      </span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="block pt-2 text-[14px] font-medium text-semantic-danger"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
