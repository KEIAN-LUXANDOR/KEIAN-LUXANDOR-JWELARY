// PAGE: MenusPage  →  src/components/admin/MenusPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import MenusPage from '@/components/admin/MenusPage';

export const metadata: Metadata = { title: 'Menus' };

// Address: /admin/menus
export default function Page() {
  return <MenusPage />;
}
