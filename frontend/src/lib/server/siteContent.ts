// Menus and collections saved in the admin, loaded on the server (answers kept 60 seconds or until something is saved in the admin).
// Nothing saved, or the backend can't be reached → the website's built-in menu and menu titles.
import { cache } from 'react';
import { NAV_MENUS } from '@/config/navigation';
import { FOOTER_COLUMNS } from '@/config/footer';
import type { FooterColumn, NavMenu } from '@/lib/types/common';
import { DEFAULT_SHIPPING, readShippingRules, type ShippingRules } from '@/lib/shop/shipping';
import type { HeroBanner } from '@/lib/catalog/heroBanner';
import { readSiteImages, withMenuPictures, type SiteImages } from '@/lib/shop/siteImages';
import { readHomeProducts } from '@/lib/shop/homeProducts';
import { BACKEND_TAG } from './cacheTag';
import { normalizeFooter, normalizeMenus } from '@/lib/catalog/siteMenus';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api${path}`, { next: { revalidate: 60, tags: [BACKEND_TAG] } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export interface SiteMenus {
  main: NavMenu[];
  footer: FooterColumn[];
}

/** Pictures changed in Admin → Pages (header, home page, footer); the others keep the website's own. */
export const getSiteImages = cache(async (): Promise<SiteImages> => readSiteImages(await get<unknown>('/settings/site-images')));

/** The main menu and footer: saved in Admin → Menus, else the built-in ones. */
export const getSiteMenus = cache(async (): Promise<SiteMenus> => {
  const [main, footer, images] = await Promise.all([get<{ items: unknown }>('/menus/main'), get<{ items: unknown }>('/menus/footer'), getSiteImages()]);
  return {
    main: (main && normalizeMenus(main.items)) || withMenuPictures(NAV_MENUS, images),
    footer: (footer && normalizeFooter(footer.items)) || FOOTER_COLUMNS,
  };
});

/** Shipping charges from Admin → Settings. */
export const getShippingRules = cache(async (): Promise<ShippingRules> => readShippingRules(await get<unknown>('/settings/shipping')) ?? DEFAULT_SHIPPING);

/** Products chosen in Admin → Pages → Home Page for "Pieces We Love", in order. null = never chosen. */
export const getHomeProductIds = cache(async (): Promise<string[] | null> => readHomeProducts(await get<unknown>('/settings/home-page')));

/** The active "Home — main banner" from Admin → Banners, or null (then config/home.ts → HERO is shown). */
export const getHeroBanner = cache(async (): Promise<HeroBanner | null> => {
  const list = await get<(HeroBanner & { active?: boolean })[]>('/banners?placement=home-hero');
  return (Array.isArray(list) && list.find((b) => b.active !== false && b.image && b.title)) || null;
});

/** A collection made in Admin → Collections (shown at /collections/{slug}). */
export interface SiteCollection {
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
}

/** One active collection, or null (not made in the admin, hidden, or backend unreachable). */
export const getSiteCollection = cache(async (slug: string): Promise<SiteCollection | null> => get<SiteCollection>(`/collections/${encodeURIComponent(slug)}`));

/** Every active collection (for the sitemap). */
export const getSiteCollections = cache(async (): Promise<SiteCollection[]> => (await get<SiteCollection[]>('/collections')) ?? []);
