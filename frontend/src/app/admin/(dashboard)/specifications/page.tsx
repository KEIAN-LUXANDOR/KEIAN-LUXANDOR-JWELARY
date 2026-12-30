// PAGE: SpecificationsPage  →  src/components/admin/SpecificationsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import SpecificationsPage from '@/components/admin/SpecificationsPage';

export const metadata: Metadata = { title: 'Specifications' };

// Address: /specifications
export default function Page() {
  return <SpecificationsPage />;
}
