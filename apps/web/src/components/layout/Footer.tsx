// Global Minimal Luxe footer matching Figma 00-global-components.svg.
// Displays brand contact, Shop/Customer Care/Account columns, and BD COD rates.

'use client';

import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@shokh/shared';
import Link from 'next/link';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { formatBdt } from '@/lib/format';

// --- Component ---

export function Footer() {
  const { insideDhakaFee, outsideDhakaFee } = useStoreSettings();

  return (
    <footer className="bg-bg-inverse text-text-inverse">
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand & Contact */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-block text-xl font-semibold tracking-[1.8px] text-text-inverse lg:text-[22px]"
            >
              SEVEN WEAR
            </Link>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-text-muted">
              Minimalist watches, glasses, t-shirts &amp; gift essentials
              curated for Bangladesh.
            </p>
            <p className="mt-5 text-xs text-border-strong">
              Dhaka, Bangladesh · 64 Districts Delivery
            </p>
            <p className="mt-1.5 font-mono text-xs text-text-muted">
              support@sevenwear.live · +880 1XXX-XXXXXX
            </p>
            <div className="mt-5 flex items-center gap-4 text-xs font-medium text-text-inverse">
              <span>Instagram</span>
              <span className="text-text-secondary">·</span>
              <span>Facebook</span>
              <span className="text-text-secondary">·</span>
              <span>YouTube</span>
            </div>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[1.2px] text-text-inverse">
                SHOP
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13px] text-text-muted">
                <li>
                  <Link
                    href="/shop"
                    className="transition-colors hover:text-text-inverse"
                  >
                    All Products
                  </Link>
                </li>
                {PRODUCT_CATEGORIES.map((category) => (
                  <li key={category}>
                    <Link
                      href={`/category/${category}`}
                      className="transition-colors hover:text-text-inverse"
                    >
                      {CATEGORY_LABELS[category]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[1.2px] text-text-inverse">
                CUSTOMER CARE
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13px] text-text-muted">
                <li>
                  <Link
                    href="/track-order"
                    className="transition-colors hover:text-text-inverse"
                  >
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link
                    href="/checkout"
                    className="transition-colors hover:text-text-inverse"
                  >
                    Delivery &amp; COD Rates
                  </Link>
                </li>
                <li>
                  <span className="text-text-muted">7-Day Easy Exchange</span>
                </li>
                <li>
                  <span className="text-text-muted">Size &amp; Fit Guide</span>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[11px] font-medium uppercase tracking-[1.2px] text-text-inverse">
                ACCOUNT &amp; PAYMENT
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13px] text-text-muted">
                <li>
                  <Link
                    href="/login"
                    className="transition-colors hover:text-text-inverse"
                  >
                    Sign In / Register
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account/addresses"
                    className="transition-colors hover:text-text-inverse"
                  >
                    Saved BD Addresses
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account/orders"
                    className="transition-colors hover:text-text-inverse"
                  >
                    Order History
                  </Link>
                </li>
                <li className="pt-1 text-[11px] text-text-secondary">
                  bKash · Nagad · Card (Coming Soon)
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-[#2A2A2A] pt-6 text-xs text-text-muted lg:flex-row lg:items-center lg:justify-between">
          <p>© 2026 SEVEN WEAR Bangladesh. All rights reserved.</p>
          <p className="text-text-secondary">
            Privacy Policy · Terms of Service
          </p>
          <p className="font-mono text-[11px] text-text-muted">
            BDT (৳) · INSIDE DHAKA {formatBdt(insideDhakaFee)} · OUTSIDE{' '}
            {formatBdt(outsideDhakaFee)}
          </p>
        </div>
      </div>
    </footer>
  );
}
