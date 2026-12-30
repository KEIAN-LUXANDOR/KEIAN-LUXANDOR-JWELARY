// PAGE: CustomersPage  →  src/components/admin/CustomersPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import CustomersPage from '@/components/admin/CustomersPage';

export const metadata: Metadata = { title: 'Customers' };

// Address: /customers
export default function Page() {
  return <CustomersPage />;
}
