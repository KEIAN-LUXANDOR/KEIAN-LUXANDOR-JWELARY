import type { Metadata } from 'next';
import CartPage from '@/views/checkout/CartPage';

export const metadata: Metadata = { title: 'Shopping Bag' };

// Address: /cart
// The page itself is in src/views/checkout/CartPage.tsx
export default function Page() {
  return <CartPage />;
}
