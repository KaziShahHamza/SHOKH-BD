// Shared Shop & Category catalog view with live API filtering, search, sort, and pagination.
// Matches Minimal Luxe Figma 02-products-desktop.svg and 02-products-mobile.svg.

'use client';

import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
} from '@shokh/shared';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { ProductCard } from '@/components/product/ProductCard';
import { api } from '@/lib/api';
import { formatBdt } from '@/lib/format';

// --- Types ---

type SortOption = 'newest' | 'price_asc' | 'price_desc';

interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
}

interface CatalogViewProps {
  initialCategory?: ProductCategory;
}

const PAGE_LIMIT = 12;

// --- Component ---

export function CatalogView({ initialCategory }: CatalogViewProps) {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sort, setSort] = useState<SortOption>('newest');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [draftMin, setDraftMin] = useState('');
  const [draftMax, setDraftMax] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const paramSearch = searchParams.get('search') ?? '';
    setSearchInput(paramSearch);
    setSearchQuery(paramSearch);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    const params = new URLSearchParams();
    if (initialCategory) {
      params.set('category', initialCategory);
    }
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    }
    if (minPrice) {
      params.set('minPrice', minPrice);
    }
    if (maxPrice) {
      params.set('maxPrice', maxPrice);
    }
    if (inStockOnly) {
      params.set('inStock', 'true');
    }
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', String(PAGE_LIMIT));

    api
      .get<ProductListResponse>(`/products?${params.toString()}`)
      .then((data) => {
        if (active) {
          setProducts(data.items ?? []);
          setTotal(data.total ?? 0);
        }
      })
      .catch(() => {
        if (active) {
          setProducts([]);
          setTotal(0);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    initialCategory,
    searchQuery,
    minPrice,
    maxPrice,
    inStockOnly,
    sort,
    page,
  ]);

  const pageTitle = initialCategory
    ? CATEGORY_LABELS[initialCategory]
    : 'All Products';
  const hasPriceFilter = Boolean(minPrice || maxPrice);
  const activeFilterCount =
    (inStockOnly ? 1 : 0) + (hasPriceFilter ? 1 : 0) + (searchQuery ? 1 : 0);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleApplyPriceFilter = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setMinPrice(draftMin.trim());
    setMaxPrice(draftMax.trim());
    setIsFilterOpen(false);
  };

  const handleClearAll = () => {
    setPage(1);
    setInStockOnly(false);
    setMinPrice('');
    setMaxPrice('');
    setDraftMin('');
    setDraftMax('');
    setSearchInput('');
    setSearchQuery('');
  };

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Breadcrumb & Header */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-text-secondary sm:text-[12px]"
        >
          <Link href="/" className="hover:text-text-primary">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-text-primary">{pageTitle}</span>
        </nav>

        <div className="mt-3 flex items-baseline justify-between gap-4 sm:justify-start">
          <h1 className="text-2xl font-medium tracking-[-0.6px] text-text-primary sm:text-[32px]">
            {pageTitle}
          </h1>
          <span className="font-mono text-xs text-text-muted sm:text-[13px]">
            {total} {total === 1 ? 'ITEM' : 'ITEMS'}
          </span>
        </div>

        {/* Category Tabs */}
        <div className="mt-5 flex items-center gap-2.5 overflow-x-auto pb-1">
          <Link
            href="/shop"
            className={`shrink-0 rounded-xs border px-4 py-2 text-xs font-medium transition-colors sm:text-[13px] ${
              !initialCategory
                ? 'border-accent-gold bg-bg-inverse text-text-inverse ring-1 ring-accent-gold'
                : 'border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary'
            }`}
          >
            All
          </Link>
          {PRODUCT_CATEGORIES.map((cat) => {
            const isActive = initialCategory === cat;
            return (
              <Link
                key={cat}
                href={`/category/${cat}`}
                className={`shrink-0 rounded-xs border px-4 py-2 text-xs font-medium transition-colors sm:text-[13px] ${
                  isActive
                    ? 'border-accent-gold bg-bg-inverse text-text-inverse ring-1 ring-accent-gold'
                    : 'border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="mt-6 border-y border-border-subtle py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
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
                onClick={() => {
                  setPage(1);
                  setInStockOnly(false);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-xs border border-accent-gold bg-bg-card px-3 text-xs font-medium text-text-primary"
              >
                <span>In Stock Only</span>
                <X className="h-3 w-3" />
              </button>
            )}

            {hasPriceFilter && (
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setMinPrice('');
                  setMaxPrice('');
                  setDraftMin('');
                  setDraftMax('');
                }}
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
                onClick={handleClearAll}
                className="px-2 text-xs text-text-muted underline hover:text-text-primary"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex-1 lg:w-56"
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products..."
                aria-label="Search catalog"
                className="h-9 w-full rounded-xs border border-border-strong bg-bg-card pl-8 pr-3 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none sm:text-[13px]"
              />
            </form>

            <select
              value={sort}
              onChange={(e) => {
                setPage(1);
                setSort(e.target.value as SortOption);
              }}
              aria-label="Sort products"
              className="h-9 rounded-xs border border-border-strong bg-bg-card px-3 text-xs text-text-primary focus:border-border-focus focus:outline-none sm:text-[13px]"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Collapsible Filter Panel */}
        {isFilterOpen && (
          <form
            onSubmit={handleApplyPriceFilter}
            className="mt-4 flex flex-wrap items-end gap-4 rounded-xs border border-border-subtle bg-bg-card p-4"
          >
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-text-primary">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setPage(1);
                  setInStockOnly(e.target.checked);
                }}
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
                onChange={(e) => setDraftMin(e.target.value)}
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
                onChange={(e) => setDraftMax(e.target.value)}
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
          </form>
        )}
      </div>

      {/* Product Grid */}
      <div className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-[4/5] w-full animate-pulse rounded-xs bg-bg-surface" />
                <div className="h-3 w-16 animate-pulse rounded-xs bg-bg-surface" />
                <div className="h-4 w-3/4 animate-pulse rounded-xs bg-bg-surface" />
                <div className="h-4 w-20 animate-pulse rounded-xs bg-bg-surface" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xs border border-border-subtle bg-bg-card px-6 py-16 text-center">
            <p className="text-base font-medium text-text-primary">
              No products found
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Try adjusting your search or filter criteria.
            </p>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-9 rounded-xs border border-border-strong bg-bg-card px-4 text-xs font-medium text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-text-secondary">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="h-9 rounded-xs border border-border-strong bg-bg-card px-4 text-xs font-medium text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
