// Shared Shop & Category catalog view with live API filtering, search, sort, and pagination.
// Matches Minimal Luxe Figma 02-products-desktop.svg and 02-products-mobile.svg.

'use client';

import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
} from '@shokh/shared';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { LuxeStagger, LuxeStaggerItem } from '@/components/motion/LuxeMotion';
import { ProductCard } from '@/components/product/ProductCard';
import { api } from '@/lib/api';
import { CatalogFilterBar, type SortOption } from './CatalogFilterBar';

// --- Types ---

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
      <CatalogFilterBar
        activeFilterCount={activeFilterCount}
        isFilterOpen={isFilterOpen}
        onToggleFilter={() => setIsFilterOpen((prev) => !prev)}
        inStockOnly={inStockOnly}
        onToggleInStock={(next) => {
          setPage(1);
          setInStockOnly(next);
        }}
        minPrice={minPrice}
        maxPrice={maxPrice}
        draftMin={draftMin}
        draftMax={draftMax}
        onDraftMinChange={setDraftMin}
        onDraftMaxChange={setDraftMax}
        onClearPrice={() => {
          setPage(1);
          setMinPrice('');
          setMaxPrice('');
          setDraftMin('');
          setDraftMax('');
        }}
        onClearAll={handleClearAll}
        onApplyPrice={handleApplyPriceFilter}
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        sort={sort}
        onSortChange={(next) => {
          setPage(1);
          setSort(next);
        }}
      />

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
          <LuxeStagger className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {products.map((product) => (
              <LuxeStaggerItem key={product.id}>
                <ProductCard product={product} />
              </LuxeStaggerItem>
            ))}
          </LuxeStagger>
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
