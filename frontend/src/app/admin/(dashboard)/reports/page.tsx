// PAGE: ReportsPage  →  src/components/admin/ReportsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ReportsPage from '@/components/admin/ReportsPage';

export const metadata: Metadata = { title: 'Reports' };

// Address: /reports
export default function Page() {
  return <ReportsPage />;
}
