import type { Metadata } from 'next';
import CategoryManager from '@/components/admin/categories/CategoryManager';

export const metadata: Metadata = { title: 'Categories' };

// Address: /products/categories
export default function Page() {
  return <CategoryManager />;
}
