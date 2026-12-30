// What a menu link can open, for the menu builder's link picker.
import { NAV_MENUS } from '@/config/navigation';
import { JEWELLERY_TYPES, METAL_CATEGORIES } from '@/config/categories';
import { getCollectionTitle } from '@/lib/catalog/collectionTitle';

export interface LinkTarget {
  value: string;
  label: string;
}
export interface LinkGroup {
  label: string;
  targets: LinkTarget[];
}

const PAGES: LinkTarget[] = [
  { value: '/', label: 'Home' },
  { value: '/shop', label: 'Shop All Jewelry' },
  { value: '/categories', label: 'All Categories' },
  { value: '/about', label: 'About Us' },
  { value: '/our-values', label: 'Our Promise' },
  { value: '/contact', label: 'Contact Us' },
  { value: '/faq', label: 'FAQ' },
  { value: '/shop-with-confidence', label: 'Shop with Confidence' },
  { value: '/shipping-policy', label: 'Shipping & Delivery' },
  { value: '/return-policy', label: 'Returns & Refunds' },
  { value: '/warranty', label: 'Warranty & Care' },
  { value: '/privacy-policy', label: 'Privacy Policy' },
  { value: '/terms', label: 'Terms & Conditions' },
  { value: '/accessibility', label: 'Accessibility' },
  { value: '/guides/engagement-ring-guide', label: 'Engagement Ring Guide' },
  { value: '/guides/ring-size-guide', label: 'Ring Size Guide' },
  { value: '/guides/choose-a-diamond', label: 'Diamond Buying Guide' },
  { value: '/guides/diamond-clarity', label: 'Diamond Clarity Explained' },
  { value: '/login', label: 'Sign In / Register' },
  { value: '/account', label: 'My Account' },
  { value: '/account/orders', label: 'My Orders' },
  { value: '/wishlist', label: 'Wishlist' },
  { value: '/cart', label: 'Shopping Bag' },
  { value: '/sitemap', label: 'Sitemap' },
];

const CATEGORY_PAGES: LinkTarget[] = [
  ...Object.values(JEWELLERY_TYPES).map((t) => ({ value: `/${t.slug}`, label: t.title })),
  ...Object.values(METAL_CATEGORIES).map((m) => ({ value: `/${m.slug}`, label: m.title })),
];

/** Collections from Admin → Collections first, then the collection pages today's menu already uses. */
export function linkGroups(adminCollections: { slug: string; name: string }[]): LinkGroup[] {
  const seen = new Set<string>();
  const fromAdmin = adminCollections.map((c) => {
    seen.add(c.slug);
    return { value: `/collections/${c.slug}`, label: c.name };
  });
  const builtIn: LinkTarget[] = [];
  NAV_MENUS.forEach((menu) =>
    [menu.to, ...menu.columns.flatMap((col) => col.links.map((l) => l.to))].forEach((to) => {
      if (!to.startsWith('/collections/')) return;
      const slug = to.slice('/collections/'.length);
      if (seen.has(slug)) return;
      seen.add(slug);
      builtIn.push({ value: to, label: getCollectionTitle(slug) });
    }),
  );
  return [
    { label: 'Collections (Admin → Collections)', targets: fromAdmin },
    { label: 'Category and metal pages', targets: CATEGORY_PAGES },
    { label: 'Other collection pages (tag products to fill them)', targets: builtIn.sort((a, b) => a.label.localeCompare(b.label)) },
    { label: 'Website pages', targets: PAGES },
  ].filter((g) => g.targets.length);
}

/** Same rule as the backend: a page on this website (/…) or a secure web address (https://…). */
export const isSafeLink = (link: string): boolean => {
  const l = link.trim();
  return Boolean(l) && !/[\s"<>\\]/.test(l) && ((l.startsWith('/') && !l.startsWith('//')) || l.startsWith('https://'));
};
