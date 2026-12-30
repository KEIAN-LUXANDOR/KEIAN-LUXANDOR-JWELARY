// PAGE: OrdersPage  →  src/components/admin/OrdersPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import OrdersPage from '@/components/admin/OrdersPage';

export const metadata: Metadata = { title: 'Orders' };

// Address: /orders
export default function Page() {
  return <OrdersPage />;
}
