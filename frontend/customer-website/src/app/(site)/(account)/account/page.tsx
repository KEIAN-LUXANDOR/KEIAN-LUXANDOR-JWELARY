import type { Metadata } from 'next';
import MyAccountPage from '@/views/account/MyAccountPage';

export const metadata: Metadata = { title: 'My Account' };

// Address: /account
// The page itself is in src/views/account/MyAccountPage.tsx
export default function Page() {
  return <MyAccountPage />;
}
