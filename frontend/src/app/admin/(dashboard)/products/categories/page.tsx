// PAGE: CategoriesPage  →  src/components/admin/CategoriesPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import CategoriesPage from '@/components/admin/CategoriesPage';

export const metadata: Metadata = { title: 'Categories' };

// Address: /products/categories
export default function Page() {
  return <CategoriesPage />;
}
