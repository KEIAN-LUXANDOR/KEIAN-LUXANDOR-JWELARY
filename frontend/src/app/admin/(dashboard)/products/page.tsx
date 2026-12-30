// PAGE: ProductsPage  →  src/components/admin/ProductsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ProductsPage from '@/components/admin/ProductsPage';

export const metadata: Metadata = { title: 'Products' };

// Address: /products
export default function Page() {
  return <ProductsPage />;
}
