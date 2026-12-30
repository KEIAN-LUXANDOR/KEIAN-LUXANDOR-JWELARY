import type { Tone } from './common';

/**
 * One piece of jewellery, as the website uses it.
 * The same shape serves gold, silver, rose gold and white gold rings,
 * necklaces, pendants… — one common product system for every category.
 */
export interface Product {
  /** Set when a list is filtered by metal: the link opens the piece in this metal. */
  chosenMetal?: string;
  id: string;
  /** Readable web address: /product/<slug>. Set in the admin (SEO), made from the name when left empty. */
  slug?: string;
  sku?: string;
  name: string;
  type: string; // "Ring", "Stud Earrings", …
  metal: string; // "14K Yellow Gold", "Sterling Silver", …
  price: number;
  badge: string | null;
  rating: number;
  reviews: number;
  description?: string;
  tone: Tone; // placeholder colour when there is no photo yet
  images?: string[];
  image?: string; // main photo
  /** Photos and videos in gallery order (from the backend's `media`). */
  media?: ProductMedia[];
  collection: string; // main collection, e.g. "rings"
  /** Tags set in the admin, e.g. "signature", "bestsellers". */
  tags?: string[];
  /** Search-engine title and description set in the admin (SEO). */
  seoTitle?: string;
  metaDescription?: string;
  shortDescription?: string;
  /** The metals this piece is made in, each with its own price. Always includes `metal`. */
  variants?: ProductVariant[];
  /** Every buyable version: metal + size, each with its own price. optionFor() in lib/catalog/product.ts picks the right one. */
  options?: ProductOption[];
  /** Earlier price, shown crossed out (only when it is higher than the price). */
  compareAtPrice?: number;
  // Optional specifications — shown on the product page when the backend sends them.
  diamondShape?: string;
  caratWeight?: number;
  /** How many diamonds the piece is set with. */
  diamondPieces?: number;
  diamondColor?: string;
  diamondClarity?: string;
}

/** One photo or video in the product gallery. */
export interface ProductMedia {
  type: 'image' | 'video';
  src: string;
  /** Cover picture for a video. */
  poster?: string;
  alt?: string;
  /** The color it shows, e.g. "Rose Gold". Empty = shown for every color. */
  color?: string;
}

/** One metal option of a product, e.g. 18K Yellow Gold at $1,691. */
export interface ProductVariant {
  metal: string;
  price: number;
  diamondPieces?: number;
  caratWeight?: number;
  /** Gold or silver weight in grams. */
  metalWeight?: number;
}

/** One buyable version. size undefined = the price counts for every size. */
export interface ProductOption {
  metal: string;
  size?: string;
  price: number;
  compareAtPrice?: number;
  diamondPieces?: number;
  caratWeight?: number;
  metalWeight?: number;
  diamondShape?: string;
  diamondColor?: string;
  diamondClarity?: string;
}

/** A product as the Spring Boot backend sends it (GET /api/products). */
export interface ApiProduct {
  id: number | string;
  sku?: string | null;
  name: string;
  type?: string | null;
  metal?: string | null;
  price: number | string;
  /** "INR", "USD" … — converted to the site currency by lib/api/products.ts. */
  currency?: string | null;
  variants?: {
    id?: number | null;
    metal?: string | null;
    price?: number | string | null;
    currency?: string | null;
    diamondPieces?: number | null;
    diamondWeight?: number | string | null;
    metalWeight?: number | string | null;
    size?: string | null;
    compareAtPrice?: number | string | null;
    diamondShape?: string | null;
    diamondColor?: string | null;
    diamondClarity?: string | null;
  }[] | null;
  slug?: string | null;
  seoTitle?: string | null;
  metaDescription?: string | null;
  shortDescription?: string | null;
  tags?: string[] | null;
  badge?: string | null;
  rating?: number | null;
  reviews?: number | null;
  description?: string | null;
  tone?: Tone | null;
  images?: string[] | null;
  /** Photos and videos (backend ProductResponse.MediaResponse). */
  media?: { mediaType?: string | null; url?: string | null; thumbnailUrl?: string | null; altText?: string | null; displayOrder?: number | null; primary?: boolean | null; variantId?: number | null }[] | null;
  category?: string | null;
  diamondShape?: string | null;
  caratWeight?: number | string | null;
  diamondPieces?: number | null;
  diamondColor?: string | null;
  diamondClarity?: string | null;
}

/** Which products a page wants. */
export interface ProductQuery {
  /** Collection or tag, e.g. "rings", "gifts", "new-arrivals". Empty = every product. */
  tag?: string;
  /** Keep only these metals, e.g. ["14K Yellow Gold"] for /diamond-gold. */
  metals?: string[];
}

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'carat-desc' | 'name';

export interface PriceBand {
  id: string;
  label: string;
  test: (price: number) => boolean;
}
