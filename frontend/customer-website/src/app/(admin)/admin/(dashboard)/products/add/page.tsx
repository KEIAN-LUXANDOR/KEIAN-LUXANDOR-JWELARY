import type { Metadata } from 'next';
import AddProduct from '@/components/admin/products/AddProduct';

export const metadata: Metadata = { title: 'Add product' };

// Address: /products/add
export default function Page() {
  return <AddProduct />;
}
