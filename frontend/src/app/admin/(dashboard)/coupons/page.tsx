// PAGE: CouponsPage  →  src/components/admin/CouponsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import CouponsPage from '@/components/admin/CouponsPage';

export const metadata: Metadata = { title: 'Coupons' };

// Address: /coupons
export default function Page() {
  return <CouponsPage />;
}
