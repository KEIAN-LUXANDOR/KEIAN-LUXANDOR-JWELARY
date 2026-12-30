'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMainMenu } from '@/components/providers/SiteMenusContext';
import { searchProducts } from '@/lib/api/products';
import { POPULAR_SEARCHES, searchCollections } from '@/lib/catalog/search';
import type { Product } from '@/lib/types/product';

/** Live search results while the customer types. `failed`: the catalogue can't be reached. */
export default function useSearch(query: string, collectionLimit = 6) {
  const menus = useMainMenu(); // from Admin → Menus
  const [found, setFound] = useState<{ query: string; products: Product[]; failed: boolean }>({ query: '', products: [], failed: false });
  const collections = useMemo(() => searchCollections(menus, query, collectionLimit), [menus, query, collectionLimit]);

  useEffect(() => {
    let current = true;
    searchProducts(query)
      .then((products) => current && setFound({ query, products, failed: false }))
      .catch(() => current && setFound({ query, products: [], failed: true }));
    return () => {
      current = false;
    };
  }, [query]);

  // Results for an older query are hidden until the new ones arrive.
  const now = found.query === query;
  return { products: now ? found.products : [], failed: now && found.failed, collections, loading: Boolean(query.trim()) && !now };
}

/** Popular searches that find something today. */
export function usePopularSearches(active: boolean, limit = 6): string[] {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    if (!active) return undefined;
    let current = true;
    Promise.all(POPULAR_SEARCHES.map(async (s) => ((await searchProducts(s)).length ? [s] : [])))
      .then((r) => current && setList(r.flat().slice(0, limit)))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [active, limit]);
  return list;
}
