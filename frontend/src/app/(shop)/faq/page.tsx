// PAGE: FaqPage  →  src/components/info/FaqPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import FaqPage from '@/components/info/FaqPage';
import { INFO_PAGES } from '@/config/infoPages';

export const metadata: Metadata = { alternates: { canonical: '/faq' }, title: INFO_PAGES['faq'].title, description: INFO_PAGES['faq'].description };

// Address: /faq
export default function Page() {
  return <FaqPage />;
}
