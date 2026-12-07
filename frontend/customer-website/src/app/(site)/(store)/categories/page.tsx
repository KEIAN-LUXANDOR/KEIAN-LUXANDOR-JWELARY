import type { Metadata } from 'next';
import CategoriesPage from '@/views/store/CategoriesPage';

export const metadata: Metadata = { title: 'Jewelry Categories', description: 'Browse rings, earrings, necklaces, bracelets and pendants, or shop by metal.' };

// Address: /categories
// The page itself is in src/views/store/CategoriesPage.tsx
export default function Page() {
  return <CategoriesPage />;
}
