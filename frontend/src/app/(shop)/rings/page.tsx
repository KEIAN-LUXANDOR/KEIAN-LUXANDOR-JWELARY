// PAGE: RingsPage  →  src/components/catalog/RingsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import RingsPage from '@/components/catalog/RingsPage';
import { JEWELLERY_TYPES } from '@/config/categories';

const category = JEWELLERY_TYPES.rings;

export const metadata: Metadata = { alternates: { canonical: '/rings' }, title: category.title, description: category.description };

// Address: /rings  (products from GET /api/products?tag=rings)
export default function Page() {
  return <RingsPage />;
}
