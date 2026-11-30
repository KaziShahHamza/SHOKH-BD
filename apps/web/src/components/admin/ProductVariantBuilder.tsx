// Variant and SKU stock builder for Admin ProductFormView.
// Supports creating variants, adjusting stock (+5/-1), and removing variants.

import { Plus, Trash2 } from 'lucide-react';

// --- Types ---

export interface DraftVariant {
  id?: string;
  sku: string;
  color: string;
  size: string;
  priceOverride: string;
  stock: string;
  lowStockThreshold: string;
  imageUrl: string;
}

interface ProductVariantBuilderProps {
  isEdit: boolean;
  variants: DraftVariant[];
  onChange: (variants: DraftVariant[]) => void;
  onStockAdjust: (variantId: string, delta: number) => void;
  onSaveNewVariant: (index: number) => void;
  onDeleteVariant: (index: number, variantId?: string) => void;
}

// --- Component ---

export function ProductVariantBuilder({
  isEdit,
  variants,
  onChange,
  onStockAdjust,
  onSaveNewVariant,
  onDeleteVariant,
}: ProductVariantBuilderProps) {
  const updateField = (
    idx: number,
    field: keyof DraftVariant,
    value: string,
  ) => {
    onChange(
      variants.map((item, i) =>
        i === idx ? { ...item, [field]: value } : item,
      ),
    );
  };

  return (
    <div className="space-y-4 rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium text-text-primary">
          Variants &amp; SKU Stock
        </h2>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...variants,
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
              onChange={(e) => updateField(idx, 'sku', e.target.value)}
              placeholder="SKU *"
              className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 font-mono text-xs"
            />
            <input
              type="text"
              value={v.color}
              onChange={(e) => updateField(idx, 'color', e.target.value)}
              placeholder="Color / Finish"
              className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs"
            />
            <input
              type="text"
              value={v.size}
              onChange={(e) => updateField(idx, 'size', e.target.value)}
              placeholder="Size / Strap"
              className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs"
            />
            <input
              type="number"
              min={0}
              disabled={Boolean(v.id)}
              value={v.stock}
              onChange={(e) => updateField(idx, 'stock', e.target.value)}
              placeholder="Stock *"
              className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs disabled:bg-bg-surface"
            />
            <input
              type="url"
              value={v.imageUrl}
              onChange={(e) => updateField(idx, 'imageUrl', e.target.value)}
              placeholder="Variant Image URL"
              className="h-9 rounded-xs border border-border-strong bg-bg-card px-2.5 text-xs"
            />

            <div className="flex items-center justify-end gap-1.5">
              {v.id ? (
                <>
                  <button
                    type="button"
                    onClick={() => onStockAdjust(v.id!, 5)}
                    className="h-8 rounded-xs border border-border-strong bg-bg-card px-2 text-[11px] font-medium hover:bg-bg-surface"
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    onClick={() => onStockAdjust(v.id!, -1)}
                    className="h-8 rounded-xs border border-border-strong bg-bg-card px-2 text-[11px] font-medium hover:bg-bg-surface"
                  >
                    -1
                  </button>
                </>
              ) : (
                isEdit && (
                  <button
                    type="button"
                    onClick={() => onSaveNewVariant(idx)}
                    className="h-8 rounded-xs bg-accent-gold px-2.5 text-[11px] font-semibold text-text-primary"
                  >
                    Save
                  </button>
                )
              )}

              {variants.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteVariant(idx, v.id)}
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
  );
}
