import type { ReactNode } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

// Every signed-in admin page uses the admin frame (src/components/admin/AdminLayout.tsx).
export default function Layout({ children }: { children: ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
