// ─────────────────────────────────────────────────────────────
// Turns a product from the backend (GET /api/products…) into the shape the website uses.
// Pure: used in the browser (lib/api/products.ts) and on the server (lib/server/catalog.ts).
// ─────────────────────────────────────────────────────────────
import type { ApiProduct, Product, ProductMedia, ProductOption, ProductVariant } from '@/lib/types/product';
import { plainDescription } from './plainDescription';
import { colorOf, toneForMetal } from './product';
import { toSiteCurrency } from '@/lib/formatPrice';

export type Rates = Record<string, number>;

// The metals a product is made in (one per metal, each with its own price), always including its main metal.
const variantsOf = (p: ApiProduct, rates: Rates): ProductVariant[] => {
  const list: ProductVariant[] = [];
  const add = (metal: string | null | undefined, price: number | string | null | undefined, currency: string | null | undefined) => {
    if (metal && !list.some((v) => v.metal === metal)) list.push({ metal, price: toSiteCurrency(Number(price) || 0, currency, rates) });
  };
  add(p.metal, p.price, p.currency);
  (p.variants || []).forEach((v) => add(v.metal, v.price ?? p.price, v.currency ?? p.currency));
  // Each metal's own weight, diamond count and carat, for the product page's details.
  return list.map((item) => {
    const v = (p.variants || []).find((x) => x.metal === item.metal);
    return { ...item, diamondPieces: v?.diamondPieces || undefined, caratWeight: Number(v?.diamondWeight) || undefined, metalWeight: Number(v?.metalWeight) || undefined };
  });
};

// Every buyable version (metal + size) with its own price and diamond details, in the backend's order.
const optionsOf = (p: ApiProduct, rates: Rates): ProductOption[] =>
  (p.variants || [])
    .filter((v) => v.metal)
    .map((v) => {
      const money = (n: number | string | null | undefined) => toSiteCurrency(Number(n) || 0, v.currency ?? p.currency, rates);
      const price = money(v.price ?? p.price);
      const before = v.compareAtPrice ? money(v.compareAtPrice) : 0;
      return {
        metal: v.metal as string,
        size: v.size?.trim() || undefined,
        price,
        compareAtPrice: before > price ? before : undefined,
        diamondPieces: v.diamondPieces || undefined,
        caratWeight: Number(v.diamondWeight) || undefined,
        metalWeight: Number(v.metalWeight) || undefined,
        diamondShape: v.diamondShape || undefined,
        diamondColor: v.diamondColor || undefined,
        diamondClarity: v.diamondClarity || undefined,
      };
    });

// Photos and videos in the order the admin set; videos keep their cover picture.
const mediaOf = (p: ApiProduct): ProductMedia[] => {
  const metalOfVariant = new Map((p.variants ?? []).map((v) => [v.id, v.metal]));
  const color = (id?: number | null) => (id ? colorOf(metalOfVariant.get(id) ?? '') || undefined : undefined);
  return (p.media ?? [])
    .filter((m) => m.url)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map((m) => ({
      type: String(m.mediaType ?? '').toUpperCase() === 'VIDEO' ? 'video' : 'image',
      src: m.url as string,
      poster: m.thumbnailUrl || undefined,
      alt: m.altText || undefined,
      color: color(m.variantId),
    }));
};

/** The main photo: the one marked main in the admin, else the first photo. */
const mainPhoto = (p: ApiProduct): string =>
  p.media?.find((m) => m.primary && String(m.mediaType ?? '').toUpperCase() !== 'VIDEO' && m.url)?.url || p.images?.[0] || '';

/** Price for the cards: the main metal's lowest price (sizes can have different prices). */
const mainOption = (p: ApiProduct, options: ProductOption[]): ProductOption | undefined =>
  options.filter((o) => o.metal === p.metal).reduce<ProductOption | undefined>((low, o) => (!low || o.price < low.price ? o : low), undefined);

export const normalizeProduct = (p: ApiProduct, rates: Rates): Product => {
  const options = optionsOf(p, rates);
  const main = mainOption(p, options);
  return {
  id: String(p.id),
  slug: p.slug || undefined,
  sku: p.sku || '',
  name: p.name,
  type: p.type || '',
  metal: p.metal || '',
  price: main?.price ?? toSiteCurrency(Number(p.price) || 0, p.currency, rates),
  compareAtPrice: main?.compareAtPrice,
  badge: p.badge || null,
  rating: p.rating ?? 0,
  reviews: p.reviews ?? 0,
  description: plainDescription(p.description || ''),
  shortDescription: p.shortDescription ? plainDescription(p.shortDescription) : undefined,
  tone: p.tone || toneForMetal(p.metal || ''),
  images: p.images || [],
  image: mainPhoto(p),
  media: mediaOf(p),
  collection: p.category || 'fine-jewelry',
  variants: variantsOf(p, rates),
  options,
  tags: p.tags ?? undefined,
  seoTitle: p.seoTitle || undefined,
  metaDescription: p.metaDescription || undefined,
  diamondShape: p.diamondShape || undefined,
  caratWeight: p.caratWeight != null ? Number(p.caratWeight) : undefined,
  diamondPieces: p.diamondPieces || undefined,
  diamondColor: p.diamondColor || undefined,
  diamondClarity: p.diamondClarity || undefined,
  };
};
