// PAGE: BannersPage  →  src/components/admin/BannersPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import BannersPage from '@/components/admin/BannersPage';

export const metadata: Metadata = { title: 'Banners' };

// Address: /banners
export default function Page() {
  return <BannersPage />;
}
