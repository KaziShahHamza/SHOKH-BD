// Basic product metadata fields for Admin ProductFormView.
// Extracted to keep ProductFormView modular and under 350 lines.

import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type ProductCategory,
  type ProductStatus,
} from '@shokh/shared';

// --- Props ---

interface ProductBasicFieldsProps {
  title: string;
  onTitleChange: (val: string) => void;
  slug: string;
  onSlugChange: (val: string) => void;
  category: ProductCategory;
  onCategoryChange: (val: ProductCategory) => void;
  status: ProductStatus;
  onStatusChange: (val: ProductStatus) => void;
  basePrice: string;
  onBasePriceChange: (val: string) => void;
  compareAtPrice: string;
  onCompareAtPriceChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
  isFeatured: boolean;
  onFeaturedChange: (val: boolean) => void;
}

// --- Component ---

export function ProductBasicFields({
  title,
  onTitleChange,
  slug,
  onSlugChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  basePrice,
  onBasePriceChange,
  compareAtPrice,
  onCompareAtPriceChange,
  description,
  onDescriptionChange,
  isFeatured,
  onFeaturedChange,
}: ProductBasicFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 rounded-xs border border-border-subtle bg-bg-card p-5 sm:grid-cols-2 sm:p-6">
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-xs font-medium text-text-secondary">
          Product Title *
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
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
          onChange={(e) => onSlugChange(e.target.value)}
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
            onChange={(e) =>
              onCategoryChange(e.target.value as ProductCategory)
            }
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
            onChange={(e) => onStatusChange(e.target.value as ProductStatus)}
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
          onChange={(e) => onBasePriceChange(e.target.value)}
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
          onChange={(e) => onCompareAtPriceChange(e.target.value)}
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
          onChange={(e) => onDescriptionChange(e.target.value)}
          className="w-full rounded-xs border border-border-strong bg-bg-card p-3 text-sm focus:border-border-focus focus:outline-none"
        />
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-text-primary sm:col-span-2">
        <input
          type="checkbox"
          checked={isFeatured}
          onChange={(e) => onFeaturedChange(e.target.checked)}
          className="h-4 w-4 accent-bg-inverse"
        />
        <span>Feature this product on Home / New Arrivals</span>
      </label>
    </div>
  );
}
