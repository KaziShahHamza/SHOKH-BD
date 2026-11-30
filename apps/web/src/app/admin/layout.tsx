// Admin route group layout wrapping all /admin/* pages in AdminShell.
// Enforces ADMIN role protection across Dashboard, Products, Orders, Customers, and Settings.

import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';

// --- Layout ---

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
