import type { Metadata } from 'next';
import EditProduct from '@/components/admin/products/EditProduct';

export const metadata: Metadata = { title: 'Edit product' };

// Address: /products/[id]
export default async function Page({ params }: PageProps<'/admin/products/[id]'>) {
  const { id } = await params;
  return <EditProduct key={id} id={id} />;
}
