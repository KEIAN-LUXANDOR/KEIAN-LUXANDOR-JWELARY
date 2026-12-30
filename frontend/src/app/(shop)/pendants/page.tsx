// PAGE: PendantsPage  →  src/components/catalog/PendantsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import PendantsPage from '@/components/catalog/PendantsPage';
import { JEWELLERY_TYPES } from '@/config/categories';

const category = JEWELLERY_TYPES.pendants;

export const metadata: Metadata = { alternates: { canonical: '/pendants' }, title: category.title, description: category.description };

// Address: /pendants  (products from GET /api/products?tag=pendants)
export default function Page() {
  return <PendantsPage />;
}
