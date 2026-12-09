// Admin Products & Stock table (/admin/products) with search, category, and status filters.
// Supports product deletion and quick navigation to create/edit views.

'use client';

import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type Product,
} from '@shokh/shared';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatBdt } from '@/lib/format';

// --- Types ---

interface AdminProductListResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
}

// --- Component ---

export function AdminProductsView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ limit: '40' });
      if (search.trim()) {
        params.set('search', search.trim());
      }
      if (category) {
        params.set('category', category);
      }
      if (status) {
        params.set('status', status);
      }
      const data = await api.get<AdminProductListResponse>(
        `/admin/products?${params.toString()}`,
      );
      setProducts(data.items ?? []);
      setTotal(data.total ?? 0);
    } catch {
      setProducts([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [search, category, status]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Delete "${product.title}" and all its variants?`,
    );
    if (!confirmed) {
      return;
    }
    try {
      await api.delete(`/admin/products/${product.id}`);
      await loadProducts();
    } catch {
      // Ignore transient delete errors.
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.4px] text-text-primary">
            Products &amp; Stock
          </h1>
          <p className="mt-0.5 font-mono text-xs text-text-muted">
            {total} TOTAL PRODUCTS
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center gap-2 rounded-xs bg-accent-primary px-5 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover"
        >
          <Plus className="h-4 w-4" />
          <span>Create Product</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xs border border-border-subtle bg-bg-card p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or slug..."
            className="h-9 w-full rounded-xs border border-border-strong bg-bg-primary pl-8 pr-3 text-xs focus:border-border-focus focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="h-9 rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
        >
          <option value="">All Categories</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
          className="h-9 rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
        >
          <option value="">All Statuses</option>
          {PRODUCT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-xs border border-border-subtle bg-bg-card">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-text-muted">
            Loading catalog...
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-xs text-text-secondary">
            No products found. Click &ldquo;Create Product&rdquo; to add one.
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border-subtle bg-bg-surface text-[10px] font-medium uppercase tracking-wider text-text-secondary">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Total Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {products.map((product) => {
                const thumb =
                  product.media.find(
                    (m) => m.isPrimary && m.type === 'IMAGE',
                  ) ?? product.media.find((m) => m.type === 'IMAGE');

                return (
                  <tr key={product.id} className="hover:bg-bg-primary/60">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="group flex items-center gap-3 rounded-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold"
                      >
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-xs border border-border-subtle bg-bg-surface transition-colors group-hover:border-accent-gold">
                          {thumb ? (
                            <Image
                              src={thumb.url}
                              alt={product.title}
                              fill
                              sizes="40px"
                              className="object-cover transition-transform duration-base group-hover:scale-105"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-text-primary transition-colors group-hover:text-accent-gold group-hover:underline">
                            {product.title}
                          </p>
                          <p className="truncate font-mono text-[10px] text-text-muted">
                            /{product.slug}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {CATEGORY_LABELS[product.category] ?? product.category}
                    </td>
                    <td className="px-4 py-3 font-medium text-text-primary">
                      {formatBdt(product.basePrice)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-xs px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          product.totalStock <= 0
                            ? 'bg-semantic-dangerBg text-semantic-danger'
                            : product.totalStock <= 5
                              ? 'bg-semantic-warningBg text-semantic-warning'
                              : 'bg-semantic-successBg text-semantic-success'
                        }`}
                      >
                        {product.totalStock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-xs border border-border-subtle bg-bg-primary px-2 py-0.5 font-mono text-[10px] text-text-secondary">
                        {product.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${product.title} on storefront`}
                          title="View on storefront"
                          className="inline-flex items-center rounded-xs border border-border-subtle p-1.5 text-text-muted hover:border-border-strong hover:text-text-primary"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="inline-flex items-center gap-1 rounded-xs border border-border-strong bg-bg-card px-2.5 py-1 text-[11px] font-medium text-text-primary hover:bg-bg-surface"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
                          aria-label={`Delete ${product.title}`}
                          className="inline-flex items-center rounded-xs border border-border-subtle p-1.5 text-text-muted hover:border-semantic-danger hover:text-semantic-danger"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
