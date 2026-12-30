'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import SortSelect from '@/components/catalog/SortSelect';
import useEscapeKey from '@/lib/hooks/useEscapeKey';
import type { Product, SortKey } from '@/lib/types/product';
import { applyFilters, categoryOptions, metalOptions, SORTS } from '@/lib/catalog/product';
import ProductFilters from './ProductFilters';
import ProductGrid from './ProductGrid';
import './ProductListing.css';

const PAGE_SIZE = 12;
const SORT_OPTIONS = (Object.keys(SORTS) as SortKey[]).map((k) => ({ value: k, label: SORTS[k].label }));

const toggleIn = (list: string[], value: string) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

/** Filters, sorting and loaded rows live in the page address (?metal=…&sort=…&show=24), so Back and shared links keep them. */
const LISTS = { category: 'category', metal: 'metal', price: 'price' } as const;
const readAddress = () => {
  const q = new URLSearchParams(window.location.search);
  const sort = q.get('sort') as SortKey | null;
  const show = Number(q.get('show'));
  return {
    categories: q.getAll(LISTS.category),
    metals: q.getAll(LISTS.metal),
    prices: q.getAll(LISTS.price),
    sort: sort && sort in SORTS ? sort : ('featured' as SortKey),
    visible: Number.isInteger(show) && show > PAGE_SIZE && show <= 1000 ? show : PAGE_SIZE,
  };
};

interface ProductListingProps {
  products: Product[];
  loading: boolean;
  error: Error | null;
  /** Hide the metal filter on single-metal pages (e.g. /diamond-gold). */
  showMetalFilter?: boolean;
}

/**
 * Listing page body: filter box (opens under its button, like Sort), sort, product grid and "Load More".
 * Used by every category page (rings, diamond-gold, collections/…).
 * Give it a `key` per collection so filters reset when the collection changes.
 */
export default function ProductListing({ products, loading, error, showMetalFilter = true }: ProductListingProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const [metals, setMetals] = useState<string[]>([]);
  const [prices, setPrices] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>('featured');
  const [visible, setVisible] = useState(PAGE_SIZE);
  // The filter box lies over the products, so they always keep the full width. On phones it fills the screen.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterBox = useRef<HTMLDivElement>(null);
  useEscapeKey(() => setFiltersOpen(false), filtersOpen);
  useEffect(() => {
    if (!filtersOpen) return undefined;
    const away = (e: Event) => !filterBox.current?.contains(e.target as Node) && setFiltersOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
    };
  }, [filtersOpen]);
  const [fromAddress, setFromAddress] = useState(false);
  /* eslint-disable react-hooks/set-state-in-effect */
  useLayoutEffect(() => {
    const saved = readAddress();
    setCategories(saved.categories);
    setMetals(saved.metals);
    setPrices(saved.prices);
    setSort(saved.sort);
    setVisible(saved.visible);
    setFromAddress(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!fromAddress) return;
    const q = new URLSearchParams(window.location.search);
    [...Object.values(LISTS), 'sort', 'show'].forEach((k) => q.delete(k));
    categories.forEach((v) => q.append(LISTS.category, v));
    metals.forEach((v) => q.append(LISTS.metal, v));
    prices.forEach((v) => q.append(LISTS.price, v));
    if (sort !== 'featured') q.set('sort', sort);
    if (visible > PAGE_SIZE) q.set('show', String(visible));
    const search = q.toString() ? `?${q}` : '';
    if (search !== window.location.search) window.history.replaceState(null, '', `${window.location.pathname}${search}${window.location.hash}`);
  }, [fromAddress, categories, metals, prices, sort, visible]);

  const metalList = useMemo(() => metalOptions(products), [products]);
  const categoryList = useMemo(() => categoryOptions(products), [products]);
  const results = useMemo(() => applyFilters(products, { categories, metals, prices, sort }), [products, categories, metals, prices, sort]);
  const activeCount = categories.length + metals.length + prices.length;
  const clearFilters = () => {
    setCategories([]);
    setMetals([]);
    setPrices([]);
  };

  // Nothing to filter in an empty collection.
  if (!loading && !error && products.length === 0) {
    return (
      <div className="container plp">
        <div className="plp__empty">
          <p className="title-text">No pieces here yet.</p>
          <p className="muted">We are still adding to this collection. You can see all our jewelry in the shop.</p>
          <Link href="/shop" className="btn">
            Shop All Jewelry
          </Link>
        </div>
      </div>
    );
  }

  const count = `${results.length} ${results.length === 1 ? 'piece' : 'pieces'}`;

  return (
    <div className="container plp">
      <div className="plp__toolbar">
        <div ref={filterBox} className={`plp__filter ${filtersOpen ? 'is-open' : ''}`}>
          <button type="button" className="plp__filter-btn" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
            <span>Filters {activeCount > 0 && `(${activeCount})`}</span>
            <Icon name={filtersOpen ? 'chevronUp' : 'chevronDown'} size={16} />
          </button>
          {filtersOpen && (
            <ProductFilters
              categoryOptions={categoryList}
              categories={categories}
              onToggleCategory={(c) => setCategories((l) => toggleIn(l, c))}
              metalOptions={metalList}
              metals={metals}
              prices={prices}
              showMetal={showMetalFilter}
              onToggleMetal={(m) => setMetals((l) => toggleIn(l, m))}
              onTogglePrice={(b) => setPrices((l) => toggleIn(l, b))}
              onClear={clearFilters}
              onClose={() => setFiltersOpen(false)}
              result={count}
            />
          )}
        </div>
        <p className="muted plp__count">{loading ? 'Loading…' : count}</p>
        <SortSelect value={sort} options={SORT_OPTIONS} onChange={setSort} />
      </div>

      {loading && <p className="plp__empty muted">Loading products…</p>}

      {error && (
        <div className="plp__empty">
          <p className="title-text">We couldn’t load these pieces right now.</p>
          <p className="muted">Please try again in a moment.</p>
          <button type="button" className="btn btn--outline" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && products.length > 0 && results.length === 0 && (
        <div className="plp__empty">
          <p className="title-text">No pieces match these filters.</p>
          <button
            type="button"
            className="btn btn--outline"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      )}

      {!loading && !error && results.length > 0 && <ProductGrid products={results.slice(0, visible)} />}

      {!loading && visible < results.length && (
        <div className="plp__more">
          <p className="muted">
            Showing {Math.min(visible, results.length)} of {results.length}
          </p>
          <button className="btn btn--outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Load More
          </button>
        </div>
      )}
    </div>
  );
}
