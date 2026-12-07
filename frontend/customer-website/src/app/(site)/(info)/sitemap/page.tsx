import type { Metadata } from 'next';
import SitemapPage from '@/views/info/SitemapPage';

export const metadata: Metadata = { title: 'Sitemap' };

// Address: /sitemap
// The page itself is in src/views/info/SitemapPage.tsx
export default function Page() {
  return <SitemapPage />;
}
