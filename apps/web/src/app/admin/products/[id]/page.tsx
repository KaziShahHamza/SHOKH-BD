// Admin Edit Product page (/admin/products/[id]) rendering ProductFormView.
// Protected by AdminLayout.

import { ProductFormView } from '@/components/admin/ProductFormView';

// --- Page ---

interface AdminEditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditProductPage({
  params,
}: AdminEditProductPageProps) {
  const { id } = await params;
  return <ProductFormView productId={id} />;
}
