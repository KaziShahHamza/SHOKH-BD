// Unified Create & Edit Product form for /admin/products/new and /admin/products/[id].
// Includes MediaManager, Specifications builder, and Variant/SKU stock management.

'use client';

import {
  createProductSchema,
  updateProductSchema,
  type ProductCategory,
  type ProductMedia,
  type ProductStatus,
  type ProductVariant,
  type ProductWithVariants,
} from '@shokh/shared';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { MediaManager } from './MediaManager';
import { ProductBasicFields } from './ProductBasicFields';
import { ProductSpecsBuilder, type SpecRow } from './ProductSpecsBuilder';
import {
  ProductVariantBuilder,
  type DraftVariant,
} from './ProductVariantBuilder';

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
      <ProductBasicFields
        title={title}
        onTitleChange={setTitle}
        slug={slug}
        onSlugChange={setSlug}
        category={category}
        onCategoryChange={setCategory}
        status={status}
        onStatusChange={setStatus}
        basePrice={basePrice}
        onBasePriceChange={setBasePrice}
        compareAtPrice={compareAtPrice}
        onCompareAtPriceChange={setCompareAtPrice}
        description={description}
        onDescriptionChange={setDescription}
        isFeatured={isFeatured}
        onFeaturedChange={setIsFeatured}
      />

      {/* Media Manager */}
      <MediaManager media={media} onChange={setMedia} />

      {/* Specifications Builder */}
      <ProductSpecsBuilder specRows={specRows} onChange={setSpecRows} />

      {/* Variants & Stock */}
      <ProductVariantBuilder
        isEdit={isEdit}
        variants={variants}
        onChange={setVariants}
        onStockAdjust={(id, delta) => void handleStockAdjust(id, delta)}
        onSaveNewVariant={(idx) => void handleAddEditVariant(idx)}
        onDeleteVariant={(idx, id) => void handleDeleteVariant(idx, id)}
      />
    </form>
  );
}
