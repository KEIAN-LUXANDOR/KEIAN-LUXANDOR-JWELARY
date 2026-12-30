// PAGE: OrderDetailsPage  →  src/components/orders/OrderDetailsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import OrderDetailsPage from '@/components/orders/OrderDetailsPage';

export const metadata: Metadata = { title: 'Order Details', robots: { index: false } };

// Address: /account/orders/KL-1001 … (one order of the signed-in customer)
export default async function Page({ params }: PageProps<'/account/orders/[id]'>) {
  const { id } = await params;
  return <OrderDetailsPage id={id} />;
}
