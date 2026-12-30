// PAGE: PaymentsPage  →  src/components/admin/PaymentsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import PaymentsPage from '@/components/admin/PaymentsPage';

export const metadata: Metadata = { title: 'Payments' };

// Address: /payments
export default function Page() {
  return <PaymentsPage />;
}
