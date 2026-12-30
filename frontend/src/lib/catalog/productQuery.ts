// Which products a listing page shows — the same rules in the browser and on the server.
import type { Product, ProductQuery } from '@/lib/types/product';
import { collectionFallback } from './collectionFallback';
import { inMetal, metalsOf } from './product';

/** Loads products from the backend: every product, or one category / tag. */
export type LoadProducts = (tag?: string) => Promise<Product[]>;

// A collection with no tagged products yet: a stand-in list (see collectionFallback.ts).
async function fallbackProducts(load: LoadProducts, tag: string): Promise<Product[]> {
  const rule = collectionFallback(tag);
  if (!rule) return [];
  const own = rule.parent ? await load(rule.parent) : [];
  const list = own.length ? own : await load(rule.category);
  return list.filter(
    (p) =>
      (!rule.metal || metalsOf(p).some((m) => m.toLowerCase().includes(rule.metal as string))) &&
      (rule.minPrice === undefined || p.price >= rule.minPrice) &&
      (rule.maxPrice === undefined || p.price < rule.maxPrice),
  );
}

/** All products, or the ones with a tag such as 'rings' or 'signature', optionally filtered by metal. */
export async function queryProducts(load: LoadProducts, { tag, metals }: ProductQuery = {}): Promise<Product[]> {
  let list = await load(tag);
  if (tag && list.length === 0) list = await fallbackProducts(load, tag);
  if (metals?.length) return list.filter((p) => metalsOf(p).some((m) => metals.includes(m))).map((p) => inMetal(p, metals));
  // "Rose Gold Engagement Rings" shows each ring in rose gold: photo, price and link
  const color = tag && collectionFallback(tag)?.metal;
  return color ? list.map((p) => inMetal(p, metalsOf(p).filter((m) => m.toLowerCase().includes(color)))) : list;
}
