import type { Metadata } from 'next';
import SearchPage from '@/views/store/SearchPage';

export const metadata: Metadata = { title: 'Search' };

// Address: /search?q=ring
// The page itself is in src/views/store/SearchPage.tsx
export default function Page() {
  return <SearchPage />;
}
