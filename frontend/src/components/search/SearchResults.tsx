'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import PageHero from '@/components/common/PageHero';
import ProductGrid from '@/components/product/ProductGrid';
import type { Product } from '@/lib/types/product';
import useSearch from './useSearch';

const PAGE_SIZE = 24;

function Results({ products }: { products: Product[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  return (
    <>
      <ProductGrid products={products.slice(0, visible)} />
      {visible < products.length && (
        <div className="plp__more">
          <p className="muted">
            Showing {visible} of {products.length}
          </p>
          <button className="btn btn--outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Load More
          </button>
        </div>
      )}
    </>
  );
}

// The search results, read from ?q= in the address.
export default function SearchResults() {
  const params = useSearchParams();
  const q = params.get('q') || '';
  const { products, collections, loading, failed } = useSearch(q, 8);
  const count = `${products.length} ${products.length === 1 ? 'piece' : 'pieces'} found`;

  return (
    <>
      <PageHero title={q ? `Results for “${q}”` : 'Search'} text={loading ? 'Searching…' : failed || !q ? undefined : count} crumbs={[{ label: 'Search' }]} small />
      <section className="section container">
        {collections.length > 0 && (
          <div className="search-chips">
            {collections.map((c) => (
              <Link key={c.to} href={c.to} className="search-ov__chip">{c.label}</Link>
            ))}
          </div>
        )}
        {loading ? (
          <p className="muted" role="status">Searching…</p>
        ) : failed ? (
          <div className="empty-state" role="alert">
            <p className="title-text">Search isn’t available right now.</p>
            <p className="muted">Please try again in a moment.</p>
            <button type="button" className="btn btn--outline" onClick={() => window.location.reload()}>Try Again</button>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p className="title-text">Nothing matched your search.</p>
            <Link href="/shop" className="btn">Browse All Jewelry</Link>
          </div>
        ) : (
          <Results key={q} products={products} />
        )}
      </section>
    </>
  );
}
