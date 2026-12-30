// PAGE: UsersPage  →  src/components/admin/UsersPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import UsersPage from '@/components/admin/UsersPage';

export const metadata: Metadata = { title: 'Admin Users' };

// Address: /users
export default function Page() {
  return <UsersPage />;
}
