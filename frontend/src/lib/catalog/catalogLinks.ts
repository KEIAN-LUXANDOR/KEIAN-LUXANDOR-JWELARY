// ─────────────────────────────────────────────────────────────
// Catalogue links and whether they have products.
// A link such as /collections/signature-rings or /rings opens a listing page; this file says which
// products that page asks for. Used by sitemap.xml to leave out pages with no products yet
// (menus always show every link — collections are filled from the admin).
// ─────────────────────────────────────────────────────────────
import type { FooterColumn, NavMenu } from '@/lib/types/common';
import type { Product, ProductQuery } from '@/lib/types/product';
import { JEWELLERY_TYPES, METAL_CATEGORIES } from '@/config/categories';
import { queryProducts } from './productQuery';

/** The products a link's listing page shows, or null when the link isn't a listing page. */
export function queryForHref(href: string): ProductQuery | null {
  const path = href.split(/[?#]/)[0];
  if (path === '/shop') return {};
  if (path.startsWith('/collections/')) return { tag: decodeURIComponent(path.slice('/collections/'.length)) };
  const type = Object.values(JEWELLERY_TYPES).find((t) => `/${t.slug}` === path);
  if (type) return { tag: type.slug };
  const metal = Object.values(METAL_CATEGORIES).find((m) => `/${m.slug}` === path);
  if (metal) return { metals: metal.metals };
  return null;
}

/** Of these links, the listing pages that would show no products (same rules as the pages themselves). */
export async function emptyLinks(all: Product[], hrefs: string[]): Promise<string[]> {
  // Same as the backend's ?tag=: the category or any admin tag.
  const load = async (tag?: string) =>
    tag ? all.filter((p) => p.collection.toLowerCase() === tag.toLowerCase() || p.tags?.some((t) => t.toLowerCase() === tag.toLowerCase())) : all;
  const empty: string[] = [];
  for (const href of new Set(hrefs)) {
    const query = queryForHref(href);
    if (query && (await queryProducts(load, query)).length === 0) empty.push(href);
  }
  return empty;
}

/** Every catalogue link the website shows: menus, footer and the home page. */
export function allMenuLinks(menus: NavMenu[], footer: FooterColumn[], extra: string[] = []): string[] {
  const links: string[] = [...extra];
  menus.forEach((menu) => {
    links.push(menu.to);
    menu.columns.forEach((col) => col.links.forEach((link) => links.push(link.to)));
    if (menu.explore) links.push(menu.explore.to);
    if (menu.feature) links.push(menu.feature.to);
  });
  footer.forEach((col) => col.links.forEach((link) => link.to && links.push(link.to)));
  return links;
}
