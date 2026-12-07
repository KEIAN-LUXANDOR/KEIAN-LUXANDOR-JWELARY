import type { Metadata } from 'next';
import Dashboard from '@/components/admin/dashboard/Dashboard';

export const metadata: Metadata = { title: 'Dashboard' };

// Address: /dashboard
export default function Page() {
  return <Dashboard />;
}
