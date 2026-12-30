// The tags the website's menus use. Tagging a product with one of these puts it on that menu page
// (e.g. "bead-strands" → Bead Strands). Categories (rings, earrings …) and metals come from the
// product itself, so they are not listed.
import { NAV_MENUS } from '@/config/navigation';
import { getCollectionTitle } from '@/lib/catalog/collectionTitle';

export interface TagGroup {
  menu: string;
  tags: { tag: string; title: string }[];
}

export const COLLECTION_TAG_GROUPS: TagGroup[] = NAV_MENUS.map((menu) => {
  const tags = new Map<string, string>();
  [menu.to, ...menu.columns.flatMap((col) => col.links.map((link) => link.to))].forEach((to) => {
    if (!to.startsWith('/collections/')) return;
    const tag = to.slice('/collections/'.length);
    if (!tags.has(tag)) tags.set(tag, getCollectionTitle(tag));
  });
  return { menu: menu.label, tags: [...tags].map(([tag, title]) => ({ tag, title })) };
}).filter((g) => g.tags.length > 0);

/** "New Arrivals" → "new-arrivals" (the form the website uses). */
export const toTag = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
