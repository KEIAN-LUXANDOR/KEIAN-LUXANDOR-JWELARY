// PAGE: HeaderPage  →  src/components/admin/pages/HeaderPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import HeaderPage from '@/components/admin/pages/HeaderPage';

export const metadata: Metadata = { title: 'Header' };

// Address: /admin/pages/header
export default function Page() {
  return <HeaderPage />;
}
