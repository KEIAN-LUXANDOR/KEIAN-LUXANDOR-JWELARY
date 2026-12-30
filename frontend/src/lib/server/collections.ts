// Which catalogue links lead to an empty page right now — worked out on the server from the live
// products (kept 60 s, like the pages). Only sitemap.xml uses it, so Google isn't sent to empty pages;
// menus and the home page always show every link. Pages join the sitemap once products are tagged.
import { cache } from 'react';
import { BEAD_STRANDS, CATEGORIES, HERO, HER_STORY } from '@/config/home';
import { FOOTER_COLUMNS } from '@/config/footer';
import { NAV_MENUS } from '@/config/navigation';
import { allMenuLinks, emptyLinks } from '@/lib/catalog/catalogLinks';
import { getServerProducts } from './catalog';
import { getSiteCollection, getSiteCollections, getSiteMenus } from './siteContent';

const HOME_LINKS = [HERO.cta.to, BEAD_STRANDS.cta.to, ...BEAD_STRANDS.links.map((l) => l.to), ...CATEGORIES.map((c) => c.to), ...HER_STORY.tiles.map((t) => t.cta.to)];

/** Is this collection linked in a menu or on the home page, made in the admin, or a tag or category of a product? Anything else is an invented address. */
export const isKnownCollection = cache(async (slug: string): Promise<boolean> => {
  const [all, menus, collection] = await Promise.all([getServerProducts('{}'), getSiteMenus(), getSiteCollection(slug)]);
  if (!all || collection) return true; // backend can't be reached: don't turn real pages away
  const href = `/collections/${slug}`;
  const same = (t: string) => t.toLowerCase() === slug.toLowerCase();
  return allMenuLinks([...menus.main, ...NAV_MENUS], [...menus.footer, ...FOOTER_COLUMNS], HOME_LINKS).some((l) => l.split(/[?#]/)[0] === href) || all.some((p) => same(p.collection) || p.tags?.some(same));
});

/** Links to empty listing pages. Empty list when the backend can't be reached (then nothing is hidden). */
export const getEmptyCatalogLinks = cache(async (): Promise<string[]> => {
  const [all, menus, collections] = await Promise.all([getServerProducts('{}'), getSiteMenus(), getSiteCollections()]);
  if (!all) return [];
  const collectionLinks = collections.map((c) => `/collections/${c.slug}`);
  return emptyLinks(all, allMenuLinks(menus.main, menus.footer, [...HOME_LINKS, ...collectionLinks]));
});
