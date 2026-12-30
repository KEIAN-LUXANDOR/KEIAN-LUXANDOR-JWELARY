// PAGE: AddressesPage  →  src/components/account/AddressesPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import AddressesPage from '@/components/account/AddressesPage';

export const metadata: Metadata = { robots: { index: false, follow: true }, title: 'My Addresses' };

// Address: /account/addresses
export default function Page() {
  return <AddressesPage />;
}
