// Sticky storefront navigation bar matching Figma 00-global-components.svg.
// Desktop (1440px): SHOKH left, 4 categories centered, Search/Account/Bag right.
// Mobile (390px): Hamburger left, SHOKH centered, Search/Bag right.

'use client';

import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@shokh/shared';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { AccountDropdown } from './AccountDropdown';
import { MobileNavDrawer } from './MobileNavDrawer';

// --- Component ---

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openDrawer } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isSearchOpen]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setIsSearchOpen(false);
    router.push(
      trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop',
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/50 bg-bg-primary/85 shadow-[0_2px_16px_rgba(0,0,0,0.04)] backdrop-blur-xl">
      <div className="relative mx-auto flex h-14 max-w-container items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-8">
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
          className="hidden items-center gap-8 lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2"
        >
          <Link
            href="/shop"
            className={`relative py-1 text-[15px] font-medium transition-colors duration-fast ${
              pathname === '/shop'
                ? 'text-text-primary'
                : 'text-text-primary/75 hover:text-text-primary'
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
                    : 'text-text-primary/75 hover:text-text-primary'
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

        {/* Right Utility Bar (Dynamic Inline Search + Account + Bag) */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center lg:flex">
            <AnimatePresence initial={false}>
              {isSearchOpen && (
                <motion.form
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 'auto', opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleSearchSubmit}
                  className="flex items-center overflow-hidden"
                >
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setIsSearchOpen(false);
                    }}
                    placeholder="Search watches, tees..."
                    aria-label="Search products"
                    className="h-8 w-32 border-b border-border-strong bg-transparent px-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-gold focus:outline-none sm:w-44 lg:w-52 lg:text-[13px]"
                  />
                </motion.form>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-label={isSearchOpen ? 'Close search' : 'Open search'}
              aria-expanded={isSearchOpen}
              className="flex h-8 w-8 items-center justify-center rounded-xs text-text-primary transition-colors duration-fast hover:bg-bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
            >
              {isSearchOpen ? (
                <X className="h-[18px] w-[18px]" strokeWidth={1.6} />
              ) : (
                <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
              )}
            </button>
          </div>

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

      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </header>
  );
}
