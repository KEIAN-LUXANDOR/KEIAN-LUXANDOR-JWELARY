// PAGE: OrderConfirmationPage  →  src/components/checkout/OrderConfirmationPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import OrderConfirmationPage from '@/components/checkout/OrderConfirmationPage';

export const metadata: Metadata = { title: 'Order Confirmation', robots: { index: false } };

// Address: /order-confirmation
export default async function Page({ searchParams }: PageProps<'/order-confirmation'>) {
  const raw = (await searchParams).order;
  return <OrderConfirmationPage orderId={(Array.isArray(raw) ? raw[0] : raw) ?? null} />;
}
