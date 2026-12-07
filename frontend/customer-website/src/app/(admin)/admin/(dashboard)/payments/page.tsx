import type { Metadata } from 'next';
import PaymentList from '@/components/admin/payments/PaymentList';

export const metadata: Metadata = { title: 'Payments' };

// Address: /payments
export default function Page() {
  return <PaymentList />;
}
