// PAGE: FooterPage  →  src/components/admin/pages/FooterPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import FooterPage from '@/components/admin/pages/FooterPage';

export const metadata: Metadata = { title: 'Footer' };

// Address: /admin/pages/footer
export default function Page() {
  return <FooterPage />;
}
