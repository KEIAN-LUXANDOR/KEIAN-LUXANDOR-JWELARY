// PAGE: SearchPage  →  src/components/search/SearchPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import SearchPage from '@/components/search/SearchPage';

export const metadata: Metadata = { robots: { index: false, follow: true }, title: 'Search' };

// Address: /search?q=ring
export default function Page() {
  return <SearchPage />;
}
