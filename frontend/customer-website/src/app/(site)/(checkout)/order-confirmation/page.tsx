import type { Metadata } from 'next';
import OrderConfirmationPage from '@/views/checkout/OrderConfirmationPage';

export const metadata: Metadata = { title: 'Order Confirmation', robots: { index: false } };

// Address: /order-confirmation
// The page itself is in src/views/checkout/OrderConfirmationPage.tsx
export default async function Page({ searchParams }: PageProps<'/order-confirmation'>) {
  const raw = (await searchParams).order;
  return <OrderConfirmationPage orderId={(Array.isArray(raw) ? raw[0] : raw) ?? null} />;
}
