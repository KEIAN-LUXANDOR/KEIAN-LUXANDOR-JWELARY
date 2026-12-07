import type { Metadata } from 'next';
import MyOrdersPage from '@/views/account/MyOrdersPage';

export const metadata: Metadata = { title: 'My Orders' };

// Address: /account/orders
// The page itself is in src/views/account/MyOrdersPage.tsx
export default function Page() {
  return <MyOrdersPage />;
}
