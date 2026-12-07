import type { Metadata } from 'next';
import OrderDetail from '@/components/admin/orders/OrderDetail';

export const metadata: Metadata = { title: 'Order' };

// Address: /orders/[id]
export default async function Page({ params }: PageProps<'/admin/orders/[id]'>) {
  const { id } = await params;
  return <OrderDetail key={id} id={id} />;
}
