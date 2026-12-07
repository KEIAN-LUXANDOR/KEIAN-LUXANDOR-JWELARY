import type { Metadata } from 'next';
import PendantsPage from '@/views/store/PendantsPage';
import { JEWELLERY_TYPES } from '@/components/catalog/categoryConfig';

const category = JEWELLERY_TYPES.pendants;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /pendants  (products from GET /api/products?tag=pendants)
// The page itself is in src/views/store/PendantsPage.tsx
export default function Page() {
  return <PendantsPage />;
}
