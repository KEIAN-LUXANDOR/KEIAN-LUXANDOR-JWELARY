import type { Metadata } from 'next';
import BraceletsPage from '@/views/store/BraceletsPage';
import { JEWELLERY_TYPES } from '@/components/catalog/categoryConfig';

const category = JEWELLERY_TYPES.bracelets;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /bracelets  (products from GET /api/products?tag=bracelets)
// The page itself is in src/views/store/BraceletsPage.tsx
export default function Page() {
  return <BraceletsPage />;
}
