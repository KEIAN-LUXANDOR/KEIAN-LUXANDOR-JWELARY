// PAGE: EditProductPage  →  src/components/admin/EditProductPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import EditProductPage from '@/components/admin/EditProductPage';

export const metadata: Metadata = { title: 'Edit product' };

// Address: /products/[id]
export default async function Page({ params }: PageProps<'/admin/products/[id]'>) {
  const { id } = await params;
  return <EditProductPage key={id} id={id} />;
}
