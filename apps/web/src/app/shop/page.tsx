// All Products catalog page (/shop) wrapping CatalogView in Suspense.
// Supports URL search params (?search=) from the Navbar search overlay.

import { Suspense } from 'react';
import { CatalogView } from '@/components/catalog/CatalogView';

// --- Page ---

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container px-4 py-12 text-xs text-text-muted sm:px-6 lg:px-8">
          Loading catalog...
        </div>
      }
    >
      <CatalogView />
    </Suspense>
  );
}
