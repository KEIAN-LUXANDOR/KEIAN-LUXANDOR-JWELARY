// PAGE: MyAccountPage  →  src/components/account/MyAccountPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import MyAccountPage from '@/components/account/MyAccountPage';

export const metadata: Metadata = { robots: { index: false, follow: true }, title: 'My Account' };

// Address: /account
export default function Page() {
  return <MyAccountPage />;
}
