// PAGE: BraceletsPage  →  src/components/catalog/BraceletsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import BraceletsPage from '@/components/catalog/BraceletsPage';
import { JEWELLERY_TYPES } from '@/config/categories';

const category = JEWELLERY_TYPES.bracelets;

export const metadata: Metadata = { alternates: { canonical: '/bracelets' }, title: category.title, description: category.description };

// Address: /bracelets  (products from GET /api/products?tag=bracelets)
export default function Page() {
  return <BraceletsPage />;
}
