'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { getProducts } from '@/lib/api/products';
import { pickInOrder } from '@/lib/shop/homeProducts';
import useFetch from '@/lib/hooks/useFetch';
import type { Product } from '@/lib/types/product';
import LovedPieces from './LovedPieces';

/** How many the website picks itself while nothing is chosen in Admin → Pages → Home Page. */
const SHOWN = 8;

// Pieces with a badge (New, Bestseller …) first, then the largest diamonds.
const byFeatured = (a: Product, b: Product) =>
  Number(Boolean(b.badge)) - Number(Boolean(a.badge)) || (b.caratWeight ?? 0) - (a.caratWeight ?? 0);

// One from each category in turn (ring, earrings, pendant, bracelet …) so they are not all of one kind.
const mixCategories = (list: Product[]): Product[] => {
  const groups = new Map<string, Product[]>();
  list.forEach((p) => groups.set(p.collection, [...(groups.get(p.collection) ?? []), p]));
  const mixed: Product[] = [];
  for (let i = 0; mixed.length < list.length; i++) {
    groups.forEach((g) => {
      if (g[i]) mixed.push(g[i]);
    });
  }
  return mixed;
};

/**
 * Home page "Pieces We Love": products chosen by staff.
 * `chosen`: the products from Admin → Pages → Home Page, in that order; null = nothing chosen yet, then a mix of 8.
 */
export default function CuratedProducts({ chosen }: { chosen: string[] | null }) {
  const { data, loading } = useFetch(() => getProducts(), 'home-curated');
  const products = useMemo(
    () => (chosen ? pickInOrder(data ?? [], chosen) : mixCategories([...(data ?? [])].sort(byFeatured)).slice(0, SHOWN)),
    [data, chosen],
  );

  // Nothing to show (none chosen, backend down or empty catalogue): leave the section out rather than show an empty band.
  if (chosen?.length === 0 || (!loading && products.length === 0)) return null;

  return (
    <section className="curated" aria-labelledby="curated-title">
      <div className="container curated__inner">
        <div className="curated__head">
          <h2 id="curated-title">Pieces We Love</h2>
        </div>
      </div>

      <div className="container curated__inner">
        {loading ? <div className="curated__loading" aria-busy="true" aria-label="Loading products" /> : <LovedPieces products={products} />}
      </div>

      <div className="container curated__inner">
        <div className="curated__more">
          <Link href="/shop" className="btn">
            Shop All Jewelry
          </Link>
        </div>
      </div>
    </section>
  );
}
