// ─────────────────────────────────────────────────────────────
// Search: which products and menu collections match what a customer types.
// Whole words from the start ("ear" finds earrings, "ring" doesn't), plural or not, usual other words
// (wedding band → rings) and small typing mistakes ("braclet" → bracelet).
// ─────────────────────────────────────────────────────────────
import type { NavMenu } from '@/lib/types/common';
import type { Product } from '@/lib/types/product';
import { metalsOf } from './product';

export interface CollectionMatch {
  label: string;
  to: string;
  group: string;
}

/** "Lab-Grown Rings" → ["lab", "grown", "ring"]. Numbers keep their decimals ("1.29"). */
const words = (text: string): string[] =>
  (text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').match(/\d+\.\d+|[a-z0-9]+/g) ?? []).map((w) =>
    w === 'jewellery' || w === 'jewelery' ? 'jewelry' : w === 'carat' || w === 'carats' || w === 'cts' ? 'ct' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w,
  );

/** Words that don't narrow a search. */
const FILLER = new Set(['a', 'an', 'and', 'the', 'in', 'for', 'of', 'with', 'my', 'me', 'her', 'women', 'woman', 'womens', 'ladie', 'jewelry', 'piece']);

/** Other words customers use for a category. Engagement and wedding collections show rings (collectionFallback.ts). */
const ALSO: Record<string, string> = { rings: 'ring band engagement wedding', earrings: 'earring', bracelets: 'bracelet', necklaces: 'necklace chain', pendants: 'pendant necklace' };

const productWords = (p: Product): Set<string> =>
  new Set(words([p.name, p.type, p.collection, ALSO[p.collection] ?? '', ...metalsOf(p), p.sku, p.badge, p.diamondShape, ...(p.tags ?? [])].filter(Boolean).join(' ')));

/** Number of single-letter changes between two words, up to `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Words of the catalogue a typed word stands for: words that start with it, else the closest spelling. */
function meanings(word: string, vocabulary: Set<string>): string[] {
  const starts = [...vocabulary].filter((v) => v === word || (word.length >= 2 && v.startsWith(word)));
  if (starts.length || word.length < 4 || /\d/.test(word)) return starts;
  const max = word.length < 7 ? 1 : 2;
  const near = [...vocabulary].filter((v) => v.length >= 4 && !/\d/.test(v)).map((v) => ({ v, d: distance(word, v, max) })).filter((x) => x.d <= max);
  const best = Math.min(...near.map((x) => x.d));
  return near.filter((x) => x.d === best).map((x) => x.v);
}

/** Products that contain every typed word, in the list's own order. */
export function searchIn(products: Product[], query: string): Product[] {
  const typed = words(query);
  const wanted = typed.filter((w) => !FILLER.has(w));
  if (!typed.length) return [];
  if (!wanted.length) return products; // "jewelry for women": everything
  const indexed = products.map((p) => ({ p, has: productWords(p) }));
  const vocabulary = new Set(indexed.flatMap((x) => [...x.has]));
  const groups = wanted.map((w) => meanings(w, vocabulary));
  return indexed.filter(({ has }) => groups.every((g) => g.some((w) => has.has(w)))).map(({ p }) => p);
}

/** Menu collections whose name matches the query (e.g. "hoop" → Hoop Earrings). `menus` = the website's menu (Admin → Menus). */
export function searchCollections(menus: NavMenu[], query: string, limit = 6): CollectionMatch[] {
  const wanted = words(query).filter((w) => !FILLER.has(w));
  if (!wanted.length) return [];
  const all = menus.flatMap((m) => m.columns.flatMap((c) => c.links.map((l) => ({ label: l.label, to: l.to, group: m.label }))));
  const vocabulary = new Set(all.flatMap((c) => words(`${c.label} ${c.group}`)));
  const groups = wanted.map((w) => meanings(w, vocabulary));
  const seen = new Set<string>();
  return all
    .filter((c) => {
      // One result per name: "Pendants" appears under several menus.
      const name = c.label.toLowerCase();
      const has = new Set(words(`${c.label} ${c.group}`));
      if (seen.has(c.to) || seen.has(name) || !groups.every((g) => g.some((w) => has.has(w)))) return false;
      seen.add(c.to);
      seen.add(name);
      return true;
    })
    .slice(0, limit);
}

/** Offered in the empty search box, first ones first. Only searches that find at least one piece are shown. */
export const POPULAR_SEARCHES = ['Engagement rings', 'Tennis bracelet', 'Hoop earrings', 'Yellow gold', 'Diamond pendant', 'Wedding band', 'Rose gold', 'Diamond earrings', 'Diamond bracelet', 'White gold rings'];

export const searchHref = (query: string) => `/search?q=${encodeURIComponent(query.trim())}`;
