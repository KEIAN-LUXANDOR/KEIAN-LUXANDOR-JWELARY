import { NAV_MENUS } from '@/config/navigation';
import { titleFromSlug } from '@/lib/text';
import { slugFromHref } from '@/config/categories';

// Collection slug → page title, from the menu: the link's full title ("Halo Engagement Rings"), else its label.
const SLUG_LABELS: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  NAV_MENUS.forEach((menu) => {
    const menuSlug = slugFromHref(menu.to);
    if (menuSlug) map[menuSlug] = menu.label;
    menu.columns.forEach((col) =>
      col.links.forEach((link) => {
        const s = slugFromHref(link.to);
        if (s && !map[s]) map[s] = link.title || link.label.replace(/^Shop All\s*/, '') || col.title;
      }),
    );
  });
  return map;
})();

export const getCollectionTitle = (slug: string): string => SLUG_LABELS[slug] || titleFromSlug(slug);
