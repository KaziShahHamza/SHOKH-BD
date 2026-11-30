// Technical specifications key-value row builder for Admin ProductFormView.
// Allows adding, editing, and removing product specification entries.

import { Plus, Trash2 } from 'lucide-react';

// --- Types ---

export interface SpecRow {
  key: string;
  value: string;
}

interface ProductSpecsBuilderProps {
  specRows: SpecRow[];
  onChange: (rows: SpecRow[]) => void;
}

// --- Component ---

export function ProductSpecsBuilder({
  specRows,
  onChange,
}: ProductSpecsBuilderProps) {
  return (
    <div className="space-y-3 rounded-xs border border-border-subtle bg-bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium text-text-primary">
          Technical Specifications
        </h2>
        <button
          type="button"
          onClick={() => onChange([...specRows, { key: '', value: '' }])}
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
              onChange(
                specRows.map((r, i) =>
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
              onChange(
                specRows.map((r, i) =>
                  i === idx ? { ...r, value: e.target.value } : r,
                ),
              )
            }
            placeholder="e.g. 40mm 316L Steel"
            className="h-9 flex-1 rounded-xs border border-border-strong px-3 text-xs"
          />
          <button
            type="button"
            onClick={() => onChange(specRows.filter((_, i) => i !== idx))}
            aria-label="Remove spec row"
            className="p-2 text-text-muted hover:text-semantic-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
