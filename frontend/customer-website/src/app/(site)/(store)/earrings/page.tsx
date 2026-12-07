import type { Metadata } from 'next';
import EarringsPage from '@/views/store/EarringsPage';
import { JEWELLERY_TYPES } from '@/components/catalog/categoryConfig';

const category = JEWELLERY_TYPES.earrings;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /earrings  (products from GET /api/products?tag=earrings)
// The page itself is in src/views/store/EarringsPage.tsx
export default function Page() {
  return <EarringsPage />;
}
