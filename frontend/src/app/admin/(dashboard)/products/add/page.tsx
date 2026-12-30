// PAGE: AddProductPage  →  src/components/admin/AddProductPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import AddProductPage from '@/components/admin/AddProductPage';

export const metadata: Metadata = { title: 'Add product' };

// Address: /products/add
export default function Page() {
  return <AddProductPage />;
}
