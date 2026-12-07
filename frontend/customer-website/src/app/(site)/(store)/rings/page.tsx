import type { Metadata } from 'next';
import RingsPage from '@/views/store/RingsPage';
import { JEWELLERY_TYPES } from '@/components/catalog/categoryConfig';

const category = JEWELLERY_TYPES.rings;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /rings  (products from GET /api/products?tag=rings)
// The page itself is in src/views/store/RingsPage.tsx
export default function Page() {
  return <RingsPage />;
}
