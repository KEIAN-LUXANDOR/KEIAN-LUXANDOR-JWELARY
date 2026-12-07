import { Suspense } from 'react';
import SearchResults from '@/components/search/SearchResults';

// Shown at: /search?q=ring
// The search words are read in the browser, so the page waits for them inside <Suspense>.
export default function SearchPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
      <SearchResults />
    </Suspense>
  );
}
