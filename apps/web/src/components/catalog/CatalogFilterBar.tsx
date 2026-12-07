// Compact single-row catalog filter, price range, search, and sort toolbar.
// Extracted from CatalogView to keep components modular and under 350 lines.

import { Search, X } from 'lucide-react';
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
    <div className="mt-5 border-y border-border-subtle py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Compact Inline Filters (In Stock + Price Range) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xs border border-border-strong bg-bg-card px-3 text-xs font-medium text-text-primary transition-colors hover:border-text-primary">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => onToggleInStock(e.target.checked)}
              className="h-3.5 w-3.5 rounded-xs border-border-strong accent-bg-inverse"
            />
            <span>In Stock</span>
          </label>

          <form
            onSubmit={onApplyPrice}
            className="flex items-center gap-1.5"
          >
            <input
              type="number"
              min={0}
              value={draftMin}
              onChange={(e) => onDraftMinChange(e.target.value)}
              placeholder="৳ Min"
              aria-label="Minimum price in BDT"
              className="h-9 w-20 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none sm:w-24"
            />
            <span className="text-xs text-text-muted">–</span>
            <input
              type="number"
              min={0}
              value={draftMax}
              onChange={(e) => onDraftMaxChange(e.target.value)}
              placeholder="৳ Max"
              aria-label="Maximum price in BDT"
              className="h-9 w-20 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none sm:w-24"
            />
            <button
              type="submit"
              className="h-9 rounded-xs bg-accent-primary px-3 text-xs font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover"
            >
              Apply
            </button>
          </form>

          {hasPriceFilter && (
            <button
              type="button"
              onClick={onClearPrice}
              className="inline-flex h-9 items-center gap-1 rounded-xs border border-accent-gold bg-bg-card px-2.5 text-xs font-medium text-text-primary"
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
              className="px-1 text-xs text-text-muted underline hover:text-text-primary"
            >
              Reset
            </button>
          )}
        </div>

        {/* Search + Sort */}
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <form onSubmit={onSearchSubmit} className="relative flex-1 sm:w-48">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              placeholder="Search products..."
              aria-label="Search catalog"
              className="h-9 w-full rounded-xs border border-border-strong bg-bg-card pl-8 pr-2.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
            />
          </form>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs text-text-primary focus:border-border-focus focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
}
