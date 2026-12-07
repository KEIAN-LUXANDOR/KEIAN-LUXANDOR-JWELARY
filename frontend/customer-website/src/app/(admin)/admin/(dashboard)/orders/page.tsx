import type { Metadata } from 'next';
import OrderList from '@/components/admin/orders/OrderList';

export const metadata: Metadata = { title: 'Orders' };

// Address: /orders
export default function Page() {
  return <OrderList />;
}
