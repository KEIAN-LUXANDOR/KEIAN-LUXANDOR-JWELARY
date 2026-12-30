// PAGE: WarrantyPage  →  src/components/info/WarrantyPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import WarrantyPage from '@/components/info/WarrantyPage';
import { INFO_PAGES } from '@/config/infoPages';

export const metadata: Metadata = { alternates: { canonical: '/warranty' }, title: INFO_PAGES['warranty'].title, description: INFO_PAGES['warranty'].description };

// Address: /warranty
export default function Page() {
  return <WarrantyPage />;
}
