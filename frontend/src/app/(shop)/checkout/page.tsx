// PAGE: CheckoutPage  →  src/components/checkout/CheckoutPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import CheckoutPage from '@/components/checkout/CheckoutPage';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

// Address: /checkout
export default function Page() {
  return <CheckoutPage />;
}
