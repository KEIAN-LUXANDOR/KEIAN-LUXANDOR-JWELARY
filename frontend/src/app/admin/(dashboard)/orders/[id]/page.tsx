// PAGE: OrderDetailPage  →  src/components/admin/OrderDetailPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import OrderDetailPage from '@/components/admin/OrderDetailPage';

export const metadata: Metadata = { title: 'Order' };

// Address: /orders/[id]
export default async function Page({ params }: PageProps<'/admin/orders/[id]'>) {
  const { id } = await params;
  return <OrderDetailPage key={id} id={id} />;
}
