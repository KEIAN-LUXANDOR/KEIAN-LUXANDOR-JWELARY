import type { Metadata } from 'next';
import AddressesPage from '@/views/account/AddressesPage';

export const metadata: Metadata = { title: 'My Addresses' };

// Address: /account/addresses
// The page itself is in src/views/account/AddressesPage.tsx
export default function Page() {
  return <AddressesPage />;
}
