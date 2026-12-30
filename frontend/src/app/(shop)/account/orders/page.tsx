// PAGE: MyOrdersPage  →  src/components/orders/MyOrdersPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import MyOrdersPage from '@/components/orders/MyOrdersPage';

export const metadata: Metadata = { robots: { index: false, follow: true }, title: 'My Orders' };

// Address: /account/orders
export default function Page() {
  return <MyOrdersPage />;
}
