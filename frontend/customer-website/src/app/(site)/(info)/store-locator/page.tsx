import type { Metadata } from 'next';
import StoreLocatorPage from '@/views/info/StoreLocatorPage';

export const metadata: Metadata = { title: 'Find a Store' };

// Address: /store-locator
// The page itself is in src/views/info/StoreLocatorPage.tsx
export default function Page() {
  return <StoreLocatorPage />;
}
