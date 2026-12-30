import { RING_SIZES } from '@/lib/catalog/product';

// Fixed choice lists used by the product form (diamond details).
// The backend has no endpoint for these lists, so they live here. Shown read-only on Admin → Specifications.
export const DIAMOND_SHAPES = ['Round', 'Oval', 'Pear', 'Emerald', 'Cushion', 'Princess', 'Marquise', 'Radiant', 'Asscher', 'Heart', 'Baguette'];
export const DIAMOND_COLOURS = ['D', 'E', 'F', 'G', 'H', 'I', 'J'];
export const DIAMOND_CLARITIES = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2'];

// Usual values offered in the product form. Staff can always type something else.
export const BADGES = ['New', 'Bestseller', 'Limited Edition', 'Signature', 'Exclusive', 'Gift Idea'];
/** "Yellow-White" = two-tone; the automatic description knows this word. */
export const METAL_COLOURS = ['Yellow', 'White', 'Rose', 'Yellow-White', 'Silver'];

/** By category web address. Shown on the website above the product name. */
const TYPES: Record<string, string[]> = {
  rings: ['Ring', 'Engagement Ring', 'Solitaire Ring', 'Halo Ring', 'Three Stone Ring', 'Promise Ring', 'Wedding Band', 'Eternity Band', 'Stackable Ring', 'Cocktail Ring'],
  earrings: ['Earrings', 'Stud Earrings', 'Hoop Earrings', 'Huggie Earrings', 'Drop Earrings', 'Dangle Earrings', 'Halo Earrings'],
  necklaces: ['Necklace', 'Diamond Necklace', 'Tennis Necklace', 'Station Necklace', 'Bead Strand', 'Choker'],
  bracelets: ['Bracelet', 'Tennis Bracelet', 'Bangle', 'Chain Bracelet', 'Cuff Bracelet', 'Bead Bracelet'],
  pendants: ['Pendant', 'Solitaire Pendant', 'Halo Pendant', 'Heart Pendant', 'Cross Pendant', 'Initial Pendant'],
};
const SIZES: Record<string, string[]> = {
  rings: RING_SIZES,
  necklaces: ['14 in', '16 in', '18 in', '20 in', '22 in', '24 in'],
  bracelets: ['6 in', '6.5 in', '7 in', '7.5 in', '8 in'],
  pendants: ['16 in', '18 in', '20 in'],
  earrings: [],
};
const all = (lists: Record<string, string[]>) => [...new Set(Object.values(lists).flat())];

/** Types for the chosen category; every type while no (or another) category is chosen. */
export const typeChoices = (categorySlug?: string): string[] => TYPES[categorySlug ?? ''] ?? all(TYPES);
export const sizeChoices = (categorySlug?: string): string[] => SIZES[categorySlug ?? ''] ?? all(SIZES);
