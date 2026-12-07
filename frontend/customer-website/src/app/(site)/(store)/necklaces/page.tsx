import type { Metadata } from 'next';
import NecklacesPage from '@/views/store/NecklacesPage';
import { JEWELLERY_TYPES } from '@/components/catalog/categoryConfig';

const category = JEWELLERY_TYPES.necklaces;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /necklaces  (products from GET /api/products?tag=necklaces)
// The page itself is in src/views/store/NecklacesPage.tsx
export default function Page() {
  return <NecklacesPage />;
}
