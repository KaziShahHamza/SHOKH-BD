// Catalog filter, active-chip, search, and sort toolbar for Shop & Category views.
// Extracted from CatalogView to keep components modular and under 350 lines.

import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { formatBdt } from '@/lib/format';

// --- Types ---

export type SortOption = 'newest' | 'price_asc' | 'price_desc';

interface CatalogFilterBarProps {
  activeFilterCount: number;
  isFilterOpen: boolean;
  onToggleFilter: () => void;
  inStockOnly: boolean;
  onToggleInStock: (next: boolean) => void;
  minPrice: string;
  maxPrice: string;
  draftMin: string;
  draftMax: string;
  onDraftMinChange: (val: string) => void;
  onDraftMaxChange: (val: string) => void;
  onClearPrice: () => void;
  onClearAll: () => void;
  onApplyPrice: (event: FormEvent) => void;
  searchInput: string;
  onSearchInputChange: (val: string) => void;
  onSearchSubmit: (event: FormEvent) => void;
  sort: SortOption;
  onSortChange: (val: SortOption) => void;
}

// --- Component ---

export function CatalogFilterBar({
  activeFilterCount,
  isFilterOpen,
  onToggleFilter,
  inStockOnly,
  onToggleInStock,
  minPrice,
  maxPrice,
  draftMin,
  draftMax,
  onDraftMinChange,
  onDraftMaxChange,
  onClearPrice,
  onClearAll,
  onApplyPrice,
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  sort,
  onSortChange,
}: CatalogFilterBarProps) {
  const hasPriceFilter = Boolean(minPrice || maxPrice);

  return (
    <div className="mt-6 border-y border-border-subtle py-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleFilter}
            aria-expanded={isFilterOpen}
            className="inline-flex h-9 items-center gap-2 rounded-xs border border-border-strong bg-bg-surface px-4 text-xs font-medium text-text-primary transition-colors hover:bg-bg-subtle sm:text-[13px]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </button>

          {inStockOnly && (
            <button
              type="button"
              onClick={() => onToggleInStock(false)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xs border border-accent-gold bg-bg-card px-3 text-xs font-medium text-text-primary"
            >
              <span>In Stock Only</span>
              <X className="h-3 w-3" />
            </button>
          )}

          {hasPriceFilter && (
            <button
              type="button"
              onClick={onClearPrice}
              className="inline-flex h-9 items-center gap-1.5 rounded-xs border border-accent-gold bg-bg-card px-3 text-xs font-medium text-text-primary"
            >
              <span>
                {minPrice ? formatBdt(Number(minPrice)) : '৳ 0'} –{' '}
                {maxPrice ? formatBdt(Number(maxPrice)) : 'Any'}
              </span>
              <X className="h-3 w-3" />
            </button>
          )}

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-2 text-xs text-text-muted underline hover:text-text-primary"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <form onSubmit={onSearchSubmit} className="relative flex-1 lg:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              placeholder="Search products..."
              aria-label="Search catalog"
              className="h-9 w-full rounded-xs border border-border-strong bg-bg-card pl-8 pr-3 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none sm:text-[13px]"
            />
          </form>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-9 rounded-xs border border-border-strong bg-bg-card px-3 text-xs text-text-primary focus:border-border-focus focus:outline-none sm:text-[13px]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isFilterOpen && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={onApplyPrice}
            className="overflow-hidden"
          >
            <div className="mt-4 flex flex-wrap items-end gap-4 rounded-xs border border-border-subtle bg-bg-card p-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-text-primary">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => onToggleInStock(e.target.checked)}
                  className="h-4 w-4 rounded-xs border-border-strong accent-bg-inverse"
                />
                <span>In Stock Only</span>
              </label>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                  Min Price (৳)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draftMin}
                  onChange={(e) => onDraftMinChange(e.target.value)}
                  placeholder="500"
                  className="h-9 w-28 rounded-xs border border-border-strong bg-bg-primary px-3 text-xs text-text-primary focus:border-border-focus focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                  Max Price (৳)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draftMax}
                  onChange={(e) => onDraftMaxChange(e.target.value)}
                  placeholder="5000"
                  className="h-9 w-28 rounded-xs border border-border-strong bg-bg-primary px-3 text-xs text-text-primary focus:border-border-focus focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="h-9 rounded-xs bg-accent-primary px-4 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
              >
                Apply Price
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
