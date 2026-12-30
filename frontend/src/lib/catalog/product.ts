import type { Tone } from '@/lib/types/common';
import type { PriceBand, Product, ProductMedia, ProductOption, SortKey } from '@/lib/types/product';

export const SORTS: Record<SortKey, { label: string; fn: (a: Product, b: Product) => number }> = {
  featured: { label: 'Newest', fn: () => 0 },
  'price-asc': { label: 'Price: Low to High', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: High to Low', fn: (a, b) => b.price - a.price },
  'carat-desc': { label: 'Carat Weight: High to Low', fn: (a, b) => (b.caratWeight ?? 0) - (a.caratWeight ?? 0) },
  name: { label: 'Name: A–Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

export const PRICE_BANDS: PriceBand[] = [
  { id: 'u500', label: 'Under $500', test: (p) => p < 500 },
  { id: '500-1000', label: '$500 – $1,000', test: (p) => p >= 500 && p < 1000 },
  { id: '1000-2500', label: '$1,000 – $2,500', test: (p) => p >= 1000 && p < 2500 },
  { id: 'o2500', label: '$2,500 & above', test: (p) => p >= 2500 },
];

/** US ring sizes 3 to 13 in half sizes (women's and men's), as US jewelers offer. Quarter sizes on request. */
export const RING_SIZES = Array.from({ length: 21 }, (_, i) => String(3 + i / 2));

const sizeOrder = (a: string, b: string) => (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b);
const optionsIn = (product: Product, metal: string): ProductOption[] => (product.options ?? []).filter((o) => o.metal === metal);

/**
 * The version a customer gets for this metal and size, and so the price. The SAME rule as the backend uses
 * for the order (OrderService.chooseVariant): the exact size, else the version for every size, else the first one.
 */
export const optionFor = (product: Product, metal: string, size: string | null): ProductOption | undefined => {
  const list = optionsIn(product, metal);
  return (size ? list.find((o) => o.size?.toLowerCase() === size.trim().toLowerCase()) : undefined) ?? list.find((o) => !o.size) ?? list[0];
};

export const priceFor = (product: Product, metal: string, size: string | null): number =>
  optionFor(product, metal, size)?.price ?? product.variants?.find((v) => v.metal === metal)?.price ?? product.price;

/** The name with the chosen metal: "18K Yellow Gold … Ring" bought in 9K → "9K Yellow Gold … Ring". Same rule as OrderService. */
export const nameFor = (product: Product, metal: string): string => {
  const inName = metalsOf(product).find((m) => product.name.includes(m));
  return inName && metal ? product.name.replace(inName, metal) : product.name;
};

/** A metal inside a sentence: "14K Yellow Gold" → "14K yellow gold", "925 Silver" → "925 sterling silver". */
const inSentence = (metal: string): string => {
  if (/silver/i.test(metal)) return '925 sterling silver';
  if (/two-tone/i.test(metal)) return `${metal.split(' ')[0]} two-tone yellow and white gold`;
  return metal.replace(/^(\d+K) (.+)$/, (_, karat: string, rest: string) => `${karat} ${rest.toLowerCase()}`);
};

/** The description with the chosen metal: its color, karat and gold weight ("9K rose gold, 1.76 g"), never those of the main metal. */
export const descriptionFor = (product: Product, metal: string): string | undefined => {
  if (!product.description || !metal || metal === product.metal) return product.description;
  const grams = (m: string) => product.variants?.find((v) => v.metal === m)?.metalWeight?.toFixed(2);
  const [before, after] = [grams(product.metal), grams(metal)];
  const main = inSentence(product.metal);
  let text = product.description.replace(new RegExp(main, 'gi'), inSentence(metal));
  // Texts by staff that name only the karat ("our 14K ring"), when the color stays the same
  const [a, b] = [main.match(/^(\d+K) (.+)$/), inSentence(metal).match(/^(\d+K) (.+)$/)];
  if (a && b && a[2] === b[2]) text = text.replace(new RegExp(`\\b${a[1]}\\b`, 'gi'), b[1]);
  if (before) text = after ? text.replace(` ${before} g`, ` ${after} g`) : text.replace(`, ${before} g`, '');
  return text;
};

/** The colors a piece is made in, each with its metals from 9K to 18K: Yellow Gold, Rose Gold, White Gold, Two-Tone Gold, Silver. */
const COLOR_ORDER = ['Yellow Gold', 'Rose Gold', 'White Gold', 'Two-Tone Gold', 'Silver'];
export const colorOf = (metal: string): string => (/silver/i.test(metal) ? 'Silver' : metal.replace(/^\d+K\s+/, ''));
export const purityOf = (metal: string): string => metal.match(/^\d+K\b/)?.[0] ?? (/silver|925/i.test(metal) ? '925' : metal);
export const colorsOf = (metals: string[]): { color: string; metals: string[] }[] => {
  const place = (c: string) => (COLOR_ORDER.includes(c) ? COLOR_ORDER.indexOf(c) : COLOR_ORDER.length);
  return [...new Set(metals.map(colorOf))].sort((a, b) => place(a) - place(b)).map((color) => ({ color, metals: metals.filter((m) => colorOf(m) === color).sort(byKarat) }));
};
/** Another color was chosen: keep the karat when the piece is made in it, else the first one. */
export const metalInColor = (metals: string[], color: string, current: string): string | undefined => {
  const list = colorsOf(metals).find((c) => c.color === color)?.metals ?? [];
  return list.find((m) => purityOf(m) === purityOf(current)) ?? list[0];
};

/**
 * Photos and videos for the chosen color, then those for every color. A color without its own photos shows white gold
 * photos for silver (they look alike), else those of the main metal. The same picture never disappears without another one.
 */
export const mediaFor = (product: Product, metal: string): ProductMedia[] => {
  const media = product.media ?? [];
  const of = (color: string) => media.filter((m) => m.color === color);
  const wanted = colorOf(metal);
  const own = [wanted, ...(wanted === 'Silver' ? ['White Gold'] : []), colorOf(product.metal)].map(of).find((l) => l.length) ?? [];
  const every = media.filter((m) => !m.color);
  return own.length || every.length ? [...own, ...every] : media;
};
/**
 * Product page: the photo beside "Made for you". With 4 photos and a video it is the third one (from the side), which then
 * leaves the gallery, so the gallery has two full rows. Otherwise the same view as the main photo.
 */
const sidePhoto = (media: ProductMedia[]): ProductMedia | undefined => {
  const pictures = media.filter((m) => m.type === 'image');
  return pictures.length > 3 && media.length % 2 === 1 ? pictures[2] : undefined;
};
export const storyPhoto = (product: Product, metal: string): string | undefined => sidePhoto(mediaFor(product, metal))?.src ?? imageFor(product, metal);
export const galleryFor = (product: Product, metal: string): ProductMedia[] => {
  const media = mediaFor(product, metal);
  const side = sidePhoto(media);
  return side ? media.filter((m) => m !== side) : media;
};
/** One photo per color for the metal buttons: the last one, where the studio shows the piece from the front. Null when a color has no photo. */
export const colorPhotos = (product: Product, colors: string[]): string[] | null => {
  const last = (color: string) => product.media?.filter((m) => m.type === 'image' && m.color === color).at(-1)?.src;
  const photos = colors.map((c) => last(c) ?? (c === 'Silver' ? last('White Gold') : undefined));
  return photos.every((p): p is string => Boolean(p)) ? photos : null;
};
/** The small picture of a piece in a chosen metal (bag, lists filtered by metal). */
export const imageFor = (product: Product, metal: string): string | undefined => {
  if (!product.media?.some((m) => m.color)) return product.image;
  const pictures = mediaFor(product, metal).filter((m) => m.type === 'image');
  // the same view as the main photo, e.g. the 4th of each color
  const main = product.media.find((m) => m.src === product.image);
  const view = product.media.filter((m) => m.type === 'image' && m.color === main?.color).findIndex((m) => m.src === product.image);
  return (pictures[view] ?? pictures[0])?.src ?? product.image;
};
/** Lists: another side of the piece, in the same metal, for when the mouse is on it. The studio's second photo, or the next one. */
export const otherPhoto = (product: Product): string | undefined => {
  const pictures = mediaFor(product, product.metal).filter((m) => m.type === 'image');
  return [pictures[1], ...pictures].find((m) => m && m.src !== product.image)?.src;
};

/** The piece as a list shows it in one of these metals: name, photo, price and link. Keeps the karat of the main metal when it can. */
export const inMetal = (product: Product, metals: string[]): Product => {
  if (!metals.length || metals.includes(product.metal)) return product;
  const wanted = metalsOf(product).filter((m) => metals.includes(m));
  const metal = wanted.find((m) => purityOf(m) === purityOf(product.metal)) ?? wanted[0];
  return metal ? { ...product, chosenMetal: metal, metal, name: nameFor(product, metal), image: imageFor(product, metal), price: priceFrom(product, metal).price, compareAtPrice: optionFor(product, metal, null)?.compareAtPrice } : product;
};

/** Lowest price of a metal, and whether its sizes have different prices ("From $1,000"). */
export const priceFrom = (product: Product, metal: string): { price: number; varies: boolean } => {
  const prices = optionsIn(product, metal).map((o) => o.price);
  if (!prices.length) return { price: priceFor(product, metal, null), varies: false };
  const price = Math.min(...prices);
  return { price, varies: prices.some((p) => p !== price) };
};

/** Every metal the piece is made in, main metal first. */
export const metalsOf = (product: Product): string[] => [...new Set([product.metal, ...(product.variants ?? []).map((v) => v.metal)])].filter(Boolean);

/** Sizes to choose from: only the sizes entered in the admin when each has its own version, else (rings) every ring size. */
export const sizesFor = (product: Product, metal: string): string[] => {
  const list = optionsIn(product, metal);
  const own = [...new Set(list.flatMap((o) => (o.size ? [o.size] : [])))];
  const everySize = list.length === 0 || list.some((o) => !o.size);
  return (isRing(product) && everySize ? [...new Set([...RING_SIZES, ...own])] : own).sort(sizeOrder);
};

/** Swatch colour for any metal name: "18K Rose Gold" → rose gold. */
export const metalColor = (metal = ''): string => {
  const m = metal.toLowerCase();
  if (m.includes('two-tone')) return 'linear-gradient(135deg, var(--metal-yellow-gold) 50%, var(--metal-white-gold) 50%)';
  if (m.includes('rose')) return 'var(--metal-rose-gold)';
  if (m.includes('yellow')) return 'var(--metal-yellow-gold)';
  if (m.includes('white')) return 'var(--metal-white-gold)';
  if (m.includes('silver') || m.includes('925')) return 'var(--metal-silver)';
  return 'var(--metal-unknown)';
};

/** "925 Silver" and "Sterling Silver" → "Silver 925"; other metals unchanged. */
export const metalLabel = (metal: string): string => (/^(925 )?(sterling )?silver( 925)?$/i.test(metal) ? 'Silver 925' : metal);

/** Picks a placeholder colour when a product has no photo yet. */
export const toneForMetal = (metal = ''): Tone => {
  const m = metal.toLowerCase();
  if (m.includes('rose')) return 'rose';
  if (m.includes('yellow')) return 'gold';
  return 'silver';
};

/** "14K Rose Gold" → "14K", "Sterling Silver" → "925 Sterling", "Platinum" → "950 Platinum". */
const metalPurity = (metal = ''): string | null => {
  const karat = metal.match(/\b(\d{1,2})K\b/i);
  if (karat) return `${karat[1]}K`;
  if (/silver|sterling/i.test(metal)) return '925 Sterling';
  if (/platinum/i.test(metal)) return '950 Platinum';
  return null;
};

/** True for rings and bands only: the Rings category, or a type with the word. Whole words, so "Earrings" does not count as a ring. */
export const isRing = (product: Product): boolean => product.collection === 'rings' || /\b(ring|band)s?\b/i.test(product.type);

/** /product/18k-yellow-gold-diamond-ring-1-29-ct — the id only for demo products without an address. */
export const productHref = (product: Pick<Product, 'id' | 'slug' | 'chosenMetal'>): string =>
  `/product/${product.slug || product.id}${product.chosenMetal ? `?metal=${encodeURIComponent(product.chosenMetal)}` : ''}`;

export interface ProductFilterState {
  /** Categories (product.collection): 'rings', 'earrings' … */
  categories?: string[];
  metals: string[];
  prices: string[];
  sort: SortKey;
}

export const applyFilters = (products: Product[], { categories = [], metals, prices, sort }: ProductFilterState): Product[] => {
  const bands = PRICE_BANDS.filter((b) => prices.includes(b.id));
  return products
    .filter((p) => !categories.length || categories.includes(p.collection))
    .filter((p) => !metals.length || metalsOf(p).some((m) => metals.includes(m)))
    .map((p) => inMetal(p, metals))
    .filter((p) => !bands.length || bands.some((b) => b.test(p.price)))
    .sort(SORTS[sort].fn);
};

/** 9K, 14K, 18K, then silver. "925 Silver" starts with a number too, so only a number with K counts. */
export const byKarat = (a: string, b: string): number => {
  const karat = (m: string) => Number(m.match(/^(\d+)K\b/)?.[1] ?? 99);
  return karat(a) - karat(b) || a.localeCompare(b);
};

export const metalOptions = (products: Product[]): string[] => [...new Set(products.flatMap(metalsOf))].sort(byKarat);

/** The categories in a list, for the Category filter: [{ value: 'rings', label: 'Rings' }, …]. */
export const categoryOptions = (products: Product[]): { value: string; label: string }[] =>
  [...new Set(products.map((p) => p.collection).filter(Boolean))]
    .sort()
    .map((c) => ({ value: c, label: c.replace(/-/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase()) }));

/** Rows for the specifications table. Rows without a value are left out. Metal weight, diamond count and carat follow the chosen metal. */
export const specificationRows = (product: Product, selectedMetal = product.metal, size: string | null = null) => {
  const variant = optionFor(product, selectedMetal, size) ?? product.variants?.find((v) => v.metal === selectedMetal);
  const own = optionFor(product, selectedMetal, size);
  const pieces = variant?.diamondPieces ?? product.diamondPieces;
  const carat = variant?.caratWeight ?? product.caratWeight;
  const grams = variant?.metalWeight;
  return [
    { label: 'Style #', value: product.sku },
    { label: 'Category', value: product.type },
    { label: 'Metal', value: metalLabel(selectedMetal) },
    { label: 'Metal Purity', value: metalPurity(selectedMetal) },
    { label: /silver|925/i.test(selectedMetal) ? 'Total Silver Weight' : 'Total Gold Weight', value: grams ? `${grams.toFixed(2)} g` : undefined },
    { label: 'Diamond Shape', value: own?.diamondShape ?? product.diamondShape },
    { label: 'Total Diamonds', value: pieces ? String(pieces) : undefined },
    { label: 'Total Carat Weight', value: carat ? `${carat.toFixed(2)} ct. tw.` : undefined },
    { label: 'Diamond Color', value: own?.diamondColor ?? product.diamondColor },
    { label: 'Diamond Clarity', value: own?.diamondClarity ?? product.diamondClarity },
  ].filter((r): r is { label: string; value: string } => Boolean(r.value));
};
