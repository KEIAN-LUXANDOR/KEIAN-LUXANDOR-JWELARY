// The pictures of the header, home page and footer that can be changed in Admin → Pages.
// Saved in the backend (SiteImagesService knows the same places); a place that was never changed keeps
// the website's own picture from config/home.ts and config/navigation.ts.
import { BEAD_STRANDS, CATEGORIES, CRAFT, HERO, HER_STORY } from '@/config/home';
import type { NavMenu } from '@/lib/types/common';

/** place → address, only the changed ones: { beads: '/media/….webp' }. */
export type SiteImages = Record<string, string>;

export interface PicturePlace {
  key: string;
  label: string;
  /** The website's own picture. */
  original?: string;
  hint: string;
  /** Width / height of the preview, like on the website. */
  ratio: string;
}

export const readSiteImages = (raw: unknown): SiteImages =>
  raw && typeof raw === 'object' && !Array.isArray(raw) ? Object.fromEntries(Object.entries(raw).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== '')) : {};

export const categoryKey = (label: string): string => `category_${label.toLowerCase()}`;
export const storyKey = (id: string): string => `story_${id}`;
export const menuKey = (menuId: string): string => `menu_${menuId}`;

const LOGO = '/icons/keian-logo-black.svg';
const LOGO_HINT = 'Dark logo, see-through PNG, about 740 × 200';
export const HEADER_LOGO: PicturePlace = { key: 'header_logo', label: 'Logo in the header', original: LOGO, hint: `${LOGO_HINT}. On the home banner it turns white by itself`, ratio: '37 / 10' };
export const FOOTER_LOGO: PicturePlace = { key: 'footer_logo', label: 'Logo in the footer', original: LOGO, hint: LOGO_HINT, ratio: '37 / 10' };

export const HERO_PLACES: PicturePlace[] = [
  { key: 'hero', label: 'Computer', original: HERO.image, hint: 'Photo: wide, about 2200 × 1100, jewelry in the middle. Video: MP4, 10 to 20 seconds, best under 10 MB, plays without sound', ratio: '2 / 1' },
  { key: 'hero_phone', label: 'Phone', original: HERO.mobileImage, hint: 'Photo: tall, about 800 × 1000. Video: tall MP4, best under 5 MB', ratio: '4 / 5' },
];
export const CATEGORY_PLACES: PicturePlace[] = CATEGORIES.map((c) => ({ key: categoryKey(c.label), label: c.label, original: c.image, hint: 'Square, about 1000 × 1000', ratio: '1 / 1' }));
export const STORY_PLACES: PicturePlace[] = HER_STORY.tiles.map((t) => ({ key: storyKey(t.id), label: t.title, original: t.image, hint: 'Wide (3 : 2), about 1500 × 1000', ratio: '3 / 2' }));
export const CRAFT_PLACE: PicturePlace = { key: 'craft', label: 'Our Craft', original: CRAFT.poster ?? CRAFT.image, hint: 'Square, about 1200 × 1200. A new picture replaces the ring video', ratio: '1 / 1' };
export const BEADS_PLACE: PicturePlace = { key: 'beads', label: 'Diamond Bead Strands', original: BEAD_STRANDS.image, hint: 'Square, about 1200 × 1200', ratio: '1 / 1' };

/** The built-in menu with the pictures from Admin → Pages → Header. */
export const withMenuPictures = (menus: NavMenu[], images: SiteImages): NavMenu[] =>
  menus.map((m) => (m.feature && images[menuKey(m.id)] ? { ...m, feature: { ...m.feature, image: images[menuKey(m.id)] } } : m));
