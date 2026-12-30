// PAGE: DashboardPage  →  src/components/admin/DashboardPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import DashboardPage from '@/components/admin/DashboardPage';

export const metadata: Metadata = { title: 'Dashboard' };

// Address: /dashboard
export default function Page() {
  return <DashboardPage />;
}
