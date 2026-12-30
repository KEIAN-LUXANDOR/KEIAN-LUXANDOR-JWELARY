// PAGE: NecklacesPage  →  src/components/catalog/NecklacesPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import NecklacesPage from '@/components/catalog/NecklacesPage';
import { JEWELLERY_TYPES } from '@/config/categories';

const category = JEWELLERY_TYPES.necklaces;

export const metadata: Metadata = { alternates: { canonical: '/necklaces' }, title: category.title, description: category.description };

// Address: /necklaces  (products from GET /api/products?tag=necklaces)
export default function Page() {
  return <NecklacesPage />;
}
