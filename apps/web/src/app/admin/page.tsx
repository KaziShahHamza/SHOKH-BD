// Admin Dashboard Overview page (/admin) rendering AdminDashboardView.
// Protected by AdminLayout (requires ADMIN role).

import { AdminDashboardView } from '@/components/admin/AdminDashboardView';

// --- Page ---

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
