// Sticky storefront navigation bar matching Figma 00-global-components.svg.
// Desktop (1440px): SHOKH left, 4 categories centered, Search/Account/Bag right.
// Mobile (390px): Hamburger left, SHOKH centered, Search/Bag right.

'use client';

import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@shokh/shared';
import { motion } from 'framer-motion';
import { Menu, Search, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { AccountDropdown } from './AccountDropdown';
import { MobileNavDrawer } from './MobileNavDrawer';
import { SearchOverlay } from './SearchOverlay';

// --- Component ---

export function Navbar() {
  const pathname = usePathname();
  const { itemCount, openDrawer } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/70 bg-bg-primary/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-container items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* Mobile Hamburger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-xs text-text-primary hover:bg-bg-surface"
          >
            <Menu className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Brand Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-[1.6px] text-text-primary lg:text-[22px] lg:tracking-[1.8px]"
        >
          <img
            src="/brand-icon.svg"
            alt="SEVEN WEAR"
            className="h-7 w-7 object-contain lg:h-8 lg:w-8"
          />
          <span>SEVEN WEAR</span>
        </Link>

        {/* Desktop Category Links */}
        <nav
          aria-label="Primary categories"
          className="hidden items-center gap-8 lg:flex"
        >
          <Link
            href="/shop"
            className={`relative py-1 text-[15px] font-medium transition-colors duration-fast ${
              pathname === '/shop'
                ? 'text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            All
            {pathname === '/shop' && (
              <motion.span
                layoutId="navbar-category-underline"
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-accent-gold"
              />
            )}
          </Link>
          {PRODUCT_CATEGORIES.map((category) => {
            const href = `/category/${category}`;
            const isActive = pathname === href;
            return (
              <Link
                key={category}
                href={href}
                className={`relative py-1 text-[15px] font-medium transition-colors duration-fast ${
                  isActive
                    ? 'text-text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {CATEGORY_LABELS[category]}
                {isActive && (
                  <motion.span
                    layoutId="navbar-category-underline"
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-accent-gold"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            aria-expanded={isSearchOpen}
            className="flex h-8 w-8 items-center justify-center rounded-xs text-text-primary transition-colors duration-fast hover:bg-bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          <div className="hidden lg:block">
            <AccountDropdown />
          </div>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping bag (${itemCount} items)`}
            className="relative flex h-8 w-8 items-center justify-center rounded-xs text-text-primary transition-colors duration-fast hover:bg-bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-gold px-1 text-[10px] font-bold leading-none text-text-primary">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </header>
  );
}
