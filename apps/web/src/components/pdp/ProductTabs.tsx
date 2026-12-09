// Full-width StarTech-style Specification and Description tabbed section.
// Matches Figma 03-product-detail-desktop.svg section 05 below the product hero.

'use client';

import { CATEGORY_LABELS, type ProductWithVariants } from '@shokh/shared';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

// --- Types ---

type TabKey = 'specification' | 'description';

interface ProductTabsProps {
  product: ProductWithVariants;
  activeSku: string;
  isInStock: boolean;
}

// --- Component ---

export function ProductTabs({
  product,
  activeSku,
  isInStock,
}: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('specification');

  const specEntries = Object.entries(product.specs ?? {});
  const displaySpecs: Array<[string, string]> =
    specEntries.length > 0
      ? specEntries
      : [
          ['Category', CATEGORY_LABELS[product.category] ?? product.category],
          ['SKU', activeSku],
          [
            'Availability',
            isInStock ? 'In Stock (Bangladesh)' : 'Out of Stock',
          ],
          ['Payment', 'Cash on Delivery (COD)'],
        ];

  return (
    <section
      aria-label="Product specifications and description"
      className="mt-12 overflow-hidden rounded-xs border border-border-subtle bg-bg-card"
    >
      {/* Tab Bar */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-border-subtle bg-bg-surface px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveTab('specification')}
          className={`h-9 rounded-xs px-5 text-[13px] transition-colors ${
            activeTab === 'specification'
              ? 'bg-bg-inverse font-semibold text-text-inverse'
              : 'border border-border-subtle bg-bg-card font-medium text-text-primary hover:bg-bg-primary'
          }`}
        >
          Specification
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('description')}
          className={`h-9 rounded-xs px-5 text-[13px] transition-colors ${
            activeTab === 'description'
              ? 'bg-bg-inverse font-semibold text-text-inverse'
              : 'border border-border-subtle bg-bg-card font-medium text-text-primary hover:bg-bg-primary'
          }`}
        >
          Description
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === 'specification' && (
              <div>
                <h2 className="mb-4 text-base font-semibold text-text-primary">
                  Technical Specifications
                </h2>
                <div className="overflow-hidden rounded-xs border border-border-subtle">
                  <table className="w-full border-collapse text-left text-sm">
                    <tbody className="divide-y divide-border-subtle">
                      {displaySpecs.map(([key, value], idx) => (
                        <tr
                          key={key}
                          className={
                            idx % 2 === 0 ? 'bg-bg-primary' : 'bg-bg-card'
                          }
                        >
                          <th className="w-2/5 px-4 py-3 font-medium text-text-secondary sm:w-1/3 sm:px-6">
                            {key}
                          </th>
                          <td className="px-4 py-3 text-text-primary sm:px-6">
                            {value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'description' && (
              <div className="max-w-3xl space-y-4">
                <h2 className="text-base font-semibold text-text-primary">
                  Product Description
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                  {product.description}
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
