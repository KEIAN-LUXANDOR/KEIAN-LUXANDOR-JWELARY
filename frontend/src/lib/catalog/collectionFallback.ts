// ─────────────────────────────────────────────────────────────
// Stand-in rules for menu collections that have no tagged products yet.
//
// Every menu link opens /collections/<slug>, which asks the backend for products tagged <slug>
// (or in that category). Until products are tagged in the admin, many lists are empty. A stand-in
// is used ONLY when the slug names nothing more than a category, a metal and/or a price — then it
// is honest to show every matching piece:
//   engagement-rings    → rings              womens-earrings → earrings
//   engagement-rose-gold → the pieces on Engagement Rings, shown in rose gold (all rings while none is tagged)
//   price-under-500 → everything under $500
// Slugs that describe a shape, style, occasion or stone (engagement-oval, rings-cocktail,
// earrings-stud, bracelets-tennis, womens-statement, signature, bead-strands, gifts-for-him …)
// return null: they show only tagged products, and the menu hides them while they are empty.
// As soon as at least one product carries the real tag, the tag wins and this is not used.
// ─────────────────────────────────────────────────────────────

export interface CollectionFallback {
  /** Backend category to load ('rings', 'earrings' …); empty = every product. */
  category?: string;
  /** Main page of the menu. Its tagged products are used when there are any: engagement-rose-gold → engagement-rings. */
  parent?: string;
  /** Metal family words the product's metal must contain: 'yellow', 'rose', 'white', 'silver'. */
  metal?: string;
  /** Price range in the site currency. */
  minPrice?: number;
  maxPrice?: number;
}

// Words that name a backend category.
const CATEGORY_WORDS: Record<string, string> = {
  ring: 'rings',
  rings: 'rings',
  earrings: 'earrings',
  bracelets: 'bracelets',
  necklaces: 'necklaces',
  pendants: 'pendants',
};

// Words that name a metal family (two-word metals are joined first: rose-gold → rose).
const METAL_WORDS: Record<string, string> = { yellow: 'yellow', rose: 'rose', white: 'white', silver: 'silver', sterling: 'silver' };

// Words that add nothing beyond "all of it": who it's for or the general kind of piece.
const NEUTRAL_WORDS = new Set(['engagement', 'wedding', 'womens', 'jewelry', 'fine', 'diamond', 'gold', 'all']);

const PRICE_BANDS: Record<string, Pick<CollectionFallback, 'minPrice' | 'maxPrice'>> = {
  'price-under-500': { maxPrice: 500 },
  'price-500-1000': { minPrice: 500, maxPrice: 1000 },
  'price-1000-2500': { minPrice: 1000, maxPrice: 2500 },
  'price-over-2500': { minPrice: 2500 },
};

// Collections that mean "all of our jewellery" (every Keian piece is a lab-grown diamond piece).
const EVERYTHING = new Set(['fine-jewelry', 'womens-jewelry', 'diamond-jewelry', 'womens-diamond-jewelry', 'new-arrivals', 'gifts', 'gifts-for-her']);

export function collectionFallback(slug: string): CollectionFallback | null {
  if (PRICE_BANDS[slug]) return { ...PRICE_BANDS[slug] };
  if (EVERYTHING.has(slug)) return {};

  // Engagement and wedding collections are rings.
  let category = /^(engagement|wedding)(-|$)/.test(slug) ? 'rings' : undefined;
  let metal: string | undefined;

  for (const word of slug.split('-')) {
    if (CATEGORY_WORDS[word]) {
      if (category && category !== CATEGORY_WORDS[word]) return null; // two different categories
      category = CATEGORY_WORDS[word];
    } else if (METAL_WORDS[word]) {
      metal = METAL_WORDS[word];
    } else if (!NEUTRAL_WORDS.has(word)) {
      return null; // a shape, style, occasion or stone: needs real tags
    }
  }

  const menu = /^(engagement|wedding)-/.exec(slug)?.[1];
  const parent = menu && slug !== `${menu}-rings` ? `${menu}-rings` : undefined;
  return category || metal ? { category, metal, parent } : null;
}
