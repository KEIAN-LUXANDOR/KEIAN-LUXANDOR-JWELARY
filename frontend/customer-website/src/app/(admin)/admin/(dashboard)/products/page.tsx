import type { Metadata } from 'next';
import ProductList from '@/components/admin/products/ProductList';

export const metadata: Metadata = { title: 'Products' };

// Address: /products
export default function Page() {
  return <ProductList />;
}
