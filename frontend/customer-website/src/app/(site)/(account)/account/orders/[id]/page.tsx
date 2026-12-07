import type { Metadata } from 'next';
import OrderDetailsPage from '@/views/account/OrderDetailsPage';

export const metadata: Metadata = { title: 'Order Details', robots: { index: false } };

// Address: /account/orders/KL-1001 … (one order of the signed-in customer)
// The page itself is in src/views/account/OrderDetailsPage.tsx
export default async function Page({ params }: PageProps<'/account/orders/[id]'>) {
  const { id } = await params;
  return <OrderDetailsPage id={id} />;
}
