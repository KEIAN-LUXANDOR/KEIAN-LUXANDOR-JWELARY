// PAGE: CategoriesPage  →  src/components/catalog/CategoriesPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import CategoriesPage from '@/components/catalog/CategoriesPage';

export const metadata: Metadata = { alternates: { canonical: '/categories' }, title: 'Jewelry Categories', description: 'Browse rings, earrings, necklaces, bracelets and pendants, or shop by metal.' };

// Address: /categories
export default function Page() {
  return <CategoriesPage />;
}
