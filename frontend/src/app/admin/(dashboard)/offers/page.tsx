// PAGE: OffersPage  →  src/components/admin/OffersPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import OffersPage from '@/components/admin/OffersPage';

export const metadata: Metadata = { title: 'Offers' };

// Address: /offers
export default function Page() {
  return <OffersPage />;
}
