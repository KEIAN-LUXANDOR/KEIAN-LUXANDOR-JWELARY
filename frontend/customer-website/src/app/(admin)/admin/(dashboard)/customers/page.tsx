import type { Metadata } from 'next';
import CustomerList from '@/components/admin/customers/CustomerList';

export const metadata: Metadata = { title: 'Customers' };

// Address: /customers
export default function Page() {
  return <CustomerList />;
}
