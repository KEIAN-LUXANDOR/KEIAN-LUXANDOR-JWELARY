// PAGE: EarringsPage  →  src/components/catalog/EarringsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import EarringsPage from '@/components/catalog/EarringsPage';
import { JEWELLERY_TYPES } from '@/config/categories';

const category = JEWELLERY_TYPES.earrings;

export const metadata: Metadata = { alternates: { canonical: '/earrings' }, title: category.title, description: category.description };

// Address: /earrings  (products from GET /api/products?tag=earrings)
export default function Page() {
  return <EarringsPage />;
}
