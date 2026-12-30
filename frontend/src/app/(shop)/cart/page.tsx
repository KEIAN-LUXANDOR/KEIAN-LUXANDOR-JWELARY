// PAGE: CartPage  →  src/components/cart/CartPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import CartPage from '@/components/cart/CartPage';

export const metadata: Metadata = { robots: { index: false, follow: true }, title: 'Shopping Bag' };

// Address: /cart
export default function Page() {
  return <CartPage />;
}
