// Desktop navbar account dropdown menu matching Minimal Luxe Figma specs.
// Renders Guest Account actions when logged out and customer/admin links when logged in.

'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { User as UserIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

// --- Component ---

export function AccountDropdown() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSignOut = async () => {
    setIsOpen(false);
    await logout();
  };

  const buttonClasses = isOpen
    ? isAuthenticated
      ? 'bg-bg-inverse text-text-inverse border-bg-inverse'
      : 'bg-bg-surface text-text-primary border-border-subtle'
    : 'text-text-primary border-transparent hover:bg-bg-surface';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Account menu"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`flex h-8 w-8 items-center justify-center rounded-xs border transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus ${buttonClasses}`}
      >
        <UserIcon className="h-[18px] w-[18px]" strokeWidth={1.6} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xs border border-bg-inverse bg-bg-card shadow-dropdown"
          >
            {!isAuthenticated ? (
              <div>
                <div className="border-b border-border-subtle px-5 py-3">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-text-muted">
                    GUEST ACCOUNT
                  </span>
                </div>
                <div className="space-y-3 p-3">
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex h-9 w-full items-center justify-center rounded-xs bg-accent-primary text-[13px] font-medium text-text-inverse transition-colors duration-fast hover:bg-accent-primaryHover"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setIsOpen(false)}
                    className="block px-2 py-1 text-[13px] font-medium text-text-primary transition-colors hover:text-accent-gold"
                  >
                    Create Account
                  </Link>
                  <div className="border-t border-border-subtle pt-2.5">
                    <Link
                      href="/track-order"
                      onClick={() => setIsOpen(false)}
                      className="block px-2 py-1 text-[13px] text-text-secondary transition-colors hover:text-text-primary"
                    >
                      Track Guest Order →
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="border-b border-border-subtle bg-bg-surface px-5 py-3">
                  <p className="truncate text-[13px] font-semibold text-text-primary">
                    {user?.name}
                  </p>
                  <p className="truncate font-mono text-[11px] text-text-secondary">
                    {user?.phone || user?.email}
                  </p>
                </div>
                <div className="py-2">
                  <Link
                    href="/account/orders"
                    onClick={() => setIsOpen(false)}
                    className="block px-5 py-2 text-[13px] font-medium text-text-primary transition-colors hover:bg-bg-primary"
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/account/addresses"
                    onClick={() => setIsOpen(false)}
                    className="block px-5 py-2 text-[13px] text-text-primary transition-colors hover:bg-bg-primary"
                  >
                    Saved BD Addresses
                  </Link>
                  <Link
                    href="/account/profile"
                    onClick={() => setIsOpen(false)}
                    className="block px-5 py-2 text-[13px] text-text-primary transition-colors hover:bg-bg-primary"
                  >
                    Profile &amp; Password
                  </Link>
                  <Link
                    href="/track-order"
                    onClick={() => setIsOpen(false)}
                    className="block px-5 py-2 text-[13px] text-text-primary transition-colors hover:bg-bg-primary"
                  >
                    Track an Order
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-between px-5 py-2 text-[13px] font-medium text-text-primary transition-colors hover:bg-bg-primary"
                    >
                      <span>Admin Console</span>
                      <span className="rounded-xs bg-accent-gold px-2 py-0.5 font-mono text-[9px] font-bold text-text-primary">
                        ADMIN
                      </span>
                    </Link>
                  )}
                </div>
                <div className="border-t border-border-subtle px-5 py-2.5">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full text-left text-[13px] font-medium text-semantic-danger transition-opacity hover:opacity-80"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
