// PAGE: CustomerDetailPage  →  src/components/admin/CustomerDetailPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import CustomerDetailPage from '@/components/admin/CustomerDetailPage';

export const metadata: Metadata = { title: 'Customer' };

// Address: /customers/[id]
export default async function Page({ params }: PageProps<'/admin/customers/[id]'>) {
  const { id } = await params;
  return <CustomerDetailPage key={id} id={id} />;
}
