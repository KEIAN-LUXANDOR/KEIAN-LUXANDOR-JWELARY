// PAGE: TermsPage  →  src/components/info/TermsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import TermsPage from '@/components/info/TermsPage';
import { INFO_PAGES } from '@/config/infoPages';

export const metadata: Metadata = { alternates: { canonical: '/terms' }, title: INFO_PAGES['terms'].title, description: INFO_PAGES['terms'].description };

// Address: /terms
export default function Page() {
  return <TermsPage />;
}
