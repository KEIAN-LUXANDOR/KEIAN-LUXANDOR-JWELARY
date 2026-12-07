import type { Metadata } from 'next';
import CheckoutPage from '@/views/checkout/CheckoutPage';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

// Address: /checkout
// The page itself is in src/views/checkout/CheckoutPage.tsx
export default function Page() {
  return <CheckoutPage />;
}
