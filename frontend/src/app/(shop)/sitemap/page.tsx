// PAGE: SitemapPage  →  src/components/info/SitemapPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import SitemapPage from '@/components/info/SitemapPage';

export const metadata: Metadata = { alternates: { canonical: '/sitemap' }, title: 'Sitemap', description: 'Every Keian Luxandor collection and page in one list.' };

// Address: /sitemap
export default function Page() {
  return <SitemapPage />;
}
