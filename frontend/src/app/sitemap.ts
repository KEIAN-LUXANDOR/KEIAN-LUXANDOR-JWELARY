import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo/productSeo';
import { productHref } from '@/lib/catalog/product';
import { getAllServerProducts } from '@/lib/server/catalog';
import { getEmptyCatalogLinks } from '@/lib/server/collections';
import { getSiteCollections, getSiteMenus, type SiteMenus } from '@/lib/server/siteContent';

// /sitemap.xml — every public page and every product, so search engines find them all.
// Rebuilt at most once an hour; products come from the backend.
export const revalidate = 3600;

const PAGES = [
  '/', '/shop', '/categories', '/rings', '/earrings', '/necklaces', '/bracelets', '/pendants',
  '/diamond-gold', '/diamond-rose', '/diamond-white', '/diamond-silver',
  '/about', '/our-values', '/contact', '/faq', '/shipping-policy', '/return-policy', '/warranty', '/privacy-policy', '/terms', '/accessibility', '/shop-with-confidence', '/sitemap',
];

/** Internal page addresses from the menus and footer (no #anchors, no external links). */
function linkedPages({ main, footer }: SiteMenus): string[] {
  const links: string[] = [];
  main.forEach((menu) => {
    links.push(menu.to);
    menu.columns.forEach((col) => col.links.forEach((link) => links.push(link.to)));
    if (menu.explore?.to) links.push(menu.explore.to);
  });
  footer.forEach((col) => col.links.forEach((link) => link.to && links.push(link.to)));
  return links.filter((to) => to.startsWith('/') && !to.includes('#') && !to.includes('?'));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [emptyList, menus, collections] = await Promise.all([getEmptyCatalogLinks(), getSiteMenus(), getSiteCollections()]);
  const empty = new Set(emptyList); // listing pages with no products yet are left out
  const collectionPages = collections.map((c) => `/collections/${c.slug}`); // Admin → Collections
  const pages = [...new Set([...PAGES, ...linkedPages(menus), ...collectionPages])].filter((path) => !empty.has(path)).map((path) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    changeFrequency: 'weekly' as const,
    priority: path === '/' ? 1 : path.startsWith('/collections/') || PAGES.slice(1, 12).includes(path) ? 0.8 : 0.5,
  }));
  const products = (await getAllServerProducts())
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${SITE_URL}${productHref(p)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
      ...(p.image ? { images: [p.image.startsWith('http') ? p.image : `${SITE_URL}${p.image}`] } : {}),
    }));
  return [...pages, ...products];
}
