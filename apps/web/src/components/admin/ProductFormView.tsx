// Unified Create & Edit Product form for /admin/products/new and /admin/products/[id].
// Includes MediaManager, Specifications builder, and Variant/SKU stock management.

'use client';

import {
  CATEGORY_LABELS,
  createProductSchema,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  updateProductSchema,
  type ProductCategory,
  type ProductMedia,
  type ProductStatus,
  type ProductVariant,
  type ProductWithVariants,
} from '@shokh/shared';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { MediaManager } from './MediaManager';

// --- Local Types ---

interface DraftVariant {
  id?: string;
  sku: string;
  color: string;
  size: string;
  priceOverride: string;
  stock: string;
  lowStockThreshold: string;
  imageUrl: string;
}

interface SpecRow {
  key: string;
  value: string;
}

// --- Component ---

export function ProductFormView({ productId }: { productId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(productId);

  const [isLoading, setIsLoading] = useState(isEdit);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<ProductCategory>('watches');
  const [status, setStatus] = useState<ProductStatus>('ACTIVE');
  const [isFeatured, setIsFeatured] = useState(false);
  const [basePrice, setBasePrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [description, setDescription] = useState('');
  const [media, setMedia] = useState<ProductMedia[]>([]);
  const [specRows, setSpecRows] = useState<SpecRow[]>([{ key: '', value: '' }]);
  const [variants, setVariants] = useState<DraftVariant[]>([
    {
      sku: '',
      color: 'Obsidian Black',
      size: '',
      priceOverride: '',
      stock: '10',
      lowStockThreshold: '5',
      imageUrl: '',
    },
  ]);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!productId) {
      return;
    }
    let active = true;
    api
      .get<{ product: ProductWithVariants }>(`/admin/products/${productId}`)
      .then((data) => {
        if (!active) {
          return;
        }
        const p = data.product;
        setTitle(p.title);
        setSlug(p.slug);
        setCategory(p.category);
        setStatus(p.status);
        setIsFeatured(p.isFeatured);
        setBasePrice(String(p.basePrice));
        setCompareAtPrice(p.compareAtPrice ? String(p.compareAtPrice) : '');
        setDescription(p.description);
        setMedia(p.media ?? []);
        const entries = Object.entries(p.specs ?? {});
        setSpecRows(
          entries.length > 0
            ? entries.map(([key, value]) => ({ key, value }))
            : [{ key: '', value: '' }],
        );
        setVariants(
          p.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            color: v.attributes.Color ?? v.attributes.Finish ?? '',
            size: v.attributes.Size ?? v.attributes.Strap ?? '',
            priceOverride: v.priceOverride ? String(v.priceOverride) : '',
            stock: String(v.stock),
            lowStockThreshold: String(v.lowStockThreshold),
            imageUrl: v.imageUrl ?? '',
          })),
        );
      })
      .catch(() => {
        if (active) {
          setErrorMessage('Failed to load product details.');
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
  }, [productId]);

  const buildSpecsRecord = () => {
    const record: Record<string, string> = {};
    for (const row of specRows) {
      if (row.key.trim() && row.value.trim()) {
        record[row.key.trim()] = row.value.trim();
      }
    }
    return record;
  };

  const toVariantPayload = (v: DraftVariant) => {
    const attributes: Record<string, string> = {};
    if (v.color.trim()) {
      attributes.Color = v.color.trim();
    }
    if (v.size.trim()) {
      attributes.Size = v.size.trim();
    }
    if (Object.keys(attributes).length === 0) {
      attributes.Edition = 'Standard';
    }
    return {
      sku: v.sku.trim(),
      attributes,
      priceOverride: v.priceOverride ? Number(v.priceOverride) : undefined,
      stock: Number(v.stock || 0),
      lowStockThreshold: Number(v.lowStockThreshold || 5),
      imageUrl: v.imageUrl.trim() || undefined,
      isActive: true,
    };
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const commonPayload = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      category,
      description: description.trim(),
      basePrice: Number(basePrice),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      media,
      specs: buildSpecsRecord(),
      status,
      isFeatured,
    };

    setIsSubmitting(true);
    try {
      if (!isEdit) {
        const parsed = createProductSchema.safeParse({
          ...commonPayload,
          variants: variants.map(toVariantPayload),
        });
        if (!parsed.success) {
          setErrorMessage(
            parsed.error.issues[0]?.message ?? 'Check product fields.',
          );
          setIsSubmitting(false);
          return;
        }
        await api.post('/admin/products', parsed.data);
        router.push('/admin/products');
      } else {
        const parsed = updateProductSchema.safeParse(commonPayload);
        if (!parsed.success) {
          setErrorMessage(
            parsed.error.issues[0]?.message ?? 'Check product fields.',
          );
          setIsSubmitting(false);
          return;
        }
        await api.patch(`/admin/products/${productId}`, parsed.data);
        setSuccessMessage('Product updated successfully.');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to save product.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStockAdjust = async (variantId: string, delta: number) => {
    try {
      const res = await api.post<{ variant: ProductVariant }>(
        `/admin/variants/${variantId}/stock`,
        {
          delta,
          reason: delta > 0 ? 'ADMIN_RESTOCK' : 'ADMIN_ADJUSTMENT',
        },
      );
      setVariants((prev) =>
        prev.map((v) =>
          v.id === variantId ? { ...v, stock: String(res.variant.stock) } : v,
        ),
      );
    } catch {
      // Ignore transient adjustment errors.
    }
  };

  const handleAddEditVariant = async (idx: number) => {
    const draft = variants[idx];
    if (!productId || !draft) {
      return;
    }
    try {
      const res = await api.post<{ variant: ProductVariant }>(
        `/admin/products/${productId}/variants`,
        toVariantPayload(draft),
      );
      setVariants((prev) =>
        prev.map((v, i) => (i === idx ? { ...v, id: res.variant.id } : v)),
      );
      setSuccessMessage(`Variant ${res.variant.sku} added.`);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      }
    }
  };

  const handleDeleteVariant = async (idx: number, variantId?: string) => {
    if (variantId) {
      try {
        await api.delete(`/admin/variants/${variantId}`);
      } catch {
        return;
      }
    }
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-xs bg-bg-surface" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="flex h-9 w-9 items-center justify-center rounded-xs border border-border-strong bg-bg-card text-text-primary hover:bg-bg-surface"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-medium tracking-[-0.4px] text-text-primary">
              {isEdit ? 'Edit Product' : 'Create Product'}
            </h1>
            <p className="text-xs text-text-secondary">
              Configure pricing, media, specifications, and SKU stock.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 rounded-xs bg-accent-primary px-6 text-xs font-medium text-text-inverse hover:bg-accent-primaryHover disabled:opacity-60"
        >
          {isSubmitting
            ? 'Saving...'
            : isEdit
              ? 'Save Product Changes'
              : 'Publish Product'}
        </button>
      </div>

      {errorMessage && (
        <div className="rounded-xs border border-semantic-danger/30 bg-semantic-dangerBg px-4 py-3 text-xs font-medium text-semantic-danger">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="rounded-xs border border-[#BBF7D0] bg-semantic-successBg px-4 py-3 text-xs font-medium text-semantic-success">
          {successMessage}
        </div>
      )}

      {/* Basic Details */}
      <div className="grid grid-cols-1 gap-4 rounded-xs border border-border-subtle bg-bg-card p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Product Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Minimalist Matte Chrono 40mm"
            className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-sm focus:border-border-focus focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            URL Slug (optional, auto-generated if empty)
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="minimalist-matte-chrono-40mm"
            className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 font-mono text-xs focus:border-border-focus focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Status *
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductStatus)}
              className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-xs"
            >
              {PRODUCT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Base Price (BDT ৳) *
          </label>
          <input
            type="number"
            required
            min={1}
            value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)}
            placeholder="2450"
            className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Compare-At Price (Optional ৳)
          </label>
          <input
            type="number"
            min={1}
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
            placeholder="2900"
            className="h-10 w-full rounded-xs border border-border-strong bg-bg-card px-3 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Description *
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xs border border-border-strong bg-bg-card p-3 text-sm focus:border-border-focus focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-text-primary sm:col-span-2">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 accent-bg-inverse"
          />
          <span>Feature this product on Home / New Arrivals</span>
        </label>
      </div>

      {/* Media Manager */}
      <MediaManager media={media} onChange={setMedia} />

      {/* Specifications Builder */}
      <div className="space-y-3 rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-medium text-text-primary">
            Technical Specifications
          </h2>
          <button
            type="button"
            onClick={() => setSpecRows((p) => [...p, { key: '', value: '' }])}
            className="inline-flex h-8 items-center gap-1 rounded-xs border border-border-strong px-3 text-xs font-medium hover:bg-bg-surface"
          >
            <Plus className="h-3 w-3" />
            <span>Add Spec</span>
          </button>
        </div>

        {specRows.map((row, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              value={row.key}
              onChange={(e) =>
                setSpecRows((prev) =>
                  prev.map((r, i) =>
                    i === idx ? { ...r, key: e.target.value } : r,
                  ),
                )
              }
              placeholder="e.g. Case Diameter"
              className="h-9 flex-1 rounded-xs border border-border-strong px-3 text-xs"
            />
            <input
              type="text"
              value={row.value}
              onChange={(e) =>
                setSpecRows((prev) =>
                  prev.map((r, i) =>
                    i === idx ? { ...r, value: e.target.value } : r,
                  ),
                )
              }
              placeholder="e.g. 40mm 316L Steel"
              className="h-9 flex-1 rounded-xs border border-border-strong px-3 text-xs"
            />
            <button
              type="button"
              onClick={() =>
                setSpecRows((prev) => prev.filter((_, i) => i !== idx))
              }
              aria-label="Remove spec row"
              className="p-2 text-text-muted hover:text-semantic-danger"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Variants & Stock */}
      <div className="space-y-4 rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-medium text-text-primary">
            Variants &amp; SKU Stock
          </h2>
          <button
            type="button"
            onClick={() =>
              setVariants((prev) => [
                ...prev,
                {
                  sku: '',
                  color: '',
                  size: '',
                  priceOverride: '',
                  stock: '10',
                  lowStockThreshold: '5',
                  imageUrl: '',
                },
              ])
            }
            className="inline-flex h-8 items-center gap-1 rounded-xs border border-border-strong px-3 text-xs font-medium hover:bg-bg-surface"
          >
            <Plus className="h-3 w-3" />
            <span>Add Variant</span>
          </button>
        </div>

        <div className="space-y-3">
          {variants.map((v, idx) => (
            <div
              key={v.id || idx}
              className="grid grid-cols-2 gap-2.5 rounded-xs border border-border-subtle bg-bg-primary p-3 sm:grid-cols-6"
            >
              <input
                type="text"
                required
                value={v.sku}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, sku: e.target.value } : item,
                    ),
                  )
                }
                placeholder="SKU *"
                className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 font-mono text-xs"
              />
              <input
                type="text"
                value={v.color}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, color: e.target.value } : item,
                    ),
                  )
                }
                placeholder="Color / Finish"
                className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs"
              />
              <input
                type="text"
                value={v.size}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, size: e.target.value } : item,
                    ),
                  )
                }
                placeholder="Size / Strap"
                className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs"
              />
              <input
                type="number"
                min={0}
                disabled={Boolean(v.id)}
                value={v.stock}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, stock: e.target.value } : item,
                    ),
                  )
                }
                placeholder="Stock *"
                className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs disabled:bg-bg-surface"
              />
              <input
                type="url"
                value={v.imageUrl}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, imageUrl: e.target.value } : item,
                    ),
                  )
                }
                placeholder="Variant Image URL"
                className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs"
              />

              <div className="flex items-center justify-end gap-1.5">
                {v.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleStockAdjust(v.id!, 5)}
                      className="h-8 rounded-xs border border-border-strong bg-bg-card px-2 text-[11px] font-medium hover:bg-bg-surface"
                    >
                      +5
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleStockAdjust(v.id!, -1)}
                      className="h-8 rounded-xs border border-border-strong bg-bg-card px-2 text-[11px] font-medium hover:bg-bg-surface"
                    >
                      -1
                    </button>
                  </>
                ) : (
                  isEdit && (
                    <button
                      type="button"
                      onClick={() => void handleAddEditVariant(idx)}
                      className="h-8 rounded-xs bg-accent-gold px-2.5 text-[11px] font-semibold text-text-primary"
                    >
                      Save
                    </button>
                  )
                )}

                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteVariant(idx, v.id)}
                    aria-label="Delete variant"
                    className="p-1.5 text-text-muted hover:text-semantic-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
