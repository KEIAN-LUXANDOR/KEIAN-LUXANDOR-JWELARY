// Admin → Products → Import CSV: one row of the file = one product, in every metal it is made in.
// The same rules as the Add product form: weights that are left empty are estimated, prices come from the rates.
import { calculatePrice, isSilver, karatOf } from '@/lib/admin/pricing/calculate';
import { parseCsv } from '@/lib/admin/utils/readCsv';
import { slugify } from '@/lib/text';
import type { JewelleryRates } from '@/lib/types/adminPricing';
import type { AdminMedia, AdminProductDraft, AdminVariant, ProductLifecycle, ReferenceOptions } from '@/lib/types/adminProduct';
import { autoDescription } from './autoDescription';
import { autoSeoDescription, autoSeoTitle } from './autoSeo';
import { DIAMOND_CLARITIES, DIAMOND_COLOURS, DIAMOND_SHAPES } from './choices';
import { toTag } from './collectionTags';
import { belongsTo, colorInAddress, forWebsite, readFileName, type FileColor } from './mediaFiles';
import { arrange, colourOf, estimateWeight, inOrder, silverReady, type MetalOption } from './metalChoice';

export interface ImportColumn {
  key: string;
  heading: string;
  need: 'Required' | 'One of these' | 'Optional';
  help: string;
  example: string;
}

/** The columns of the file, in the order of the template. The page shows this list as the guide. The Excel template (public/templates) must have the same ones. */
export const IMPORT_COLUMNS: ImportColumn[] = [
  { key: 'sku', heading: 'SKU', need: 'Required', help: 'Your own number for the product, for example KLJ001. Every product needs a different one. All gold colors of one design share one SKU.', example: 'EXAMPLE-KLJ001' },
  { key: 'name', heading: 'Name', need: 'Required', help: 'The name on the website. Leave the metal out: the customer chooses it.', example: 'Oval Halo Diamond Ring' },
  { key: 'category', heading: 'Category', need: 'Required', help: 'Rings, Earrings, Necklaces, Bracelets or Pendants.', example: 'Rings' },
  { key: 'type', heading: 'Type', need: 'Optional', help: 'For example Halo Ring, Stud Earrings, Tennis Bracelet.', example: 'Halo Ring' },
  { key: 'metals', heading: 'Metals', need: 'Optional', help: 'Empty = every gold color in 9K, 14K and 18K, and silver when it has a rate. Or a list: “Yellow Gold, White Gold”, “14K, 18K”, “14K Rose Gold, Silver”.', example: '' },
  { key: 'main', heading: 'Main metal', need: 'Optional', help: 'The metal shown first in the shop. Empty = 14K Yellow Gold.', example: '14K White Gold' },
  { key: 'w9', heading: '9K weight (g)', need: 'One of these', help: 'Gold weight in grams, the same for every color. Design sheets without 9K: use the 10K weight.', example: '' },
  { key: 'w14', heading: '14K weight (g)', need: 'One of these', help: 'One weight is enough: the empty ones are estimated from it. The real workshop weight is always better.', example: '3.5' },
  { key: 'w18', heading: '18K weight (g)', need: 'One of these', help: 'Gold weight in grams.', example: '' },
  { key: 'w925', heading: 'Silver weight (g)', need: 'One of these', help: 'Silver weight in grams.', example: '' },
  { key: 'pieces', heading: 'Diamond pieces', need: 'Optional', help: 'How many diamonds. Empty = no diamonds.', example: '21' },
  { key: 'carat', heading: 'Total diamond weight (ct)', need: 'Optional', help: 'All diamonds together, in carats.', example: '1.2' },
  { key: 'shape', heading: 'Diamond shape', need: 'Optional', help: `${DIAMOND_SHAPES.join(', ')}.`, example: 'Oval' },
  { key: 'colour', heading: 'Diamond color', need: 'Optional', help: 'D to J.', example: 'F' },
  { key: 'clarity', heading: 'Diamond clarity', need: 'Optional', help: `${DIAMOND_CLARITIES.join(', ')}.`, example: 'VS1' },
  { key: 'p9', heading: '9K price (₹)', need: 'Optional', help: 'Empty = calculated from Admin → Pricing. Fill it only to set your own price.', example: '' },
  { key: 'p14', heading: '14K price (₹)', need: 'Optional', help: 'Empty = calculated. Your own price if you fill it.', example: '' },
  { key: 'p18', heading: '18K price (₹)', need: 'Optional', help: 'Empty = calculated. Your own price if you fill it.', example: '' },
  { key: 'p925', heading: 'Silver price (₹)', need: 'Optional', help: 'Empty = calculated. Your own price if you fill it.', example: '' },
  { key: 'photos', heading: 'Photos and videos', need: 'Optional', help: 'Empty = the website finds them by the SKU in the file name, for example KLJ001@Y-1.png (@Y yellow, @R rose, @W white, @S silver; then 1, 2, 3 …). Or write the file names, or paste links that start with https://, with a comma between them. The last photo of the first color becomes the main photo.', example: 'KLJ001@Y-1.png, KLJ001@Y-2.png, KLJ001@Y-3.mp4, KLJ001@R-1.png, KLJ001@R-2.png, KLJ001@W-1.png, KLJ001@W-2.png' },
  { key: 'tags', heading: 'Collections', need: 'Optional', help: 'Collection pages, for example: gifts, new arrivals.', example: 'new arrivals' },
  { key: 'badge', heading: 'Badge', need: 'Optional', help: 'Small label on the photo: New, Bestseller …', example: 'New' },
  { key: 'description', heading: 'Description', need: 'Optional', help: 'Empty = written from the metal, weight and diamonds.', example: '' },
  { key: 'status', heading: 'Status', need: 'Optional', help: 'Draft (hidden) or Active (on the website). Empty = Draft.', example: 'Draft' },
];

/** Rows of the template: everything filled in, photos as links, and the least that is needed. A SKU that starts with EXAMPLE is never imported. */
const SHORT_EXAMPLES: Record<string, string>[] = [
  { sku: 'EXAMPLE-KLJ002', name: 'Pear Diamond Pendant', category: 'Pendants', metals: 'Yellow Gold, Rose Gold', w14: '2.1', pieces: '1', carat: '0.5', shape: 'Pear', photos: 'https://your-storage-address/KLJ002@Y-1.png, https://your-storage-address/KLJ002@R-1.png' },
  { sku: 'EXAMPLE-KLJ003', name: 'Round Diamond Stud Earrings', category: 'Earrings', w14: '1.8' },
];
export const TEMPLATE_ROWS: string[][] = [IMPORT_COLUMNS.map((c) => c.example), ...SHORT_EXAMPLES.map((row) => IMPORT_COLUMNS.map((c) => row[c.key] ?? ''))];

const plain = (s: string) => s.toLowerCase().replace(/colour/g, 'color').replace(/[^a-z0-9]+/g, '');
const KEYS = new Map(IMPORT_COLUMNS.map((c) => [plain(c.heading), c.key]));
// Other headings people use for the same thing.
Object.entries({ stylenumber: 'sku', style: 'sku', stylesku: 'sku', productname: 'name', metal: 'metals', diamondweight: 'carat', diamondweightct: 'carat', photo: 'photos', photos: 'photos', videos: 'photos', images: 'photos', tags: 'tags', silver925weightg: 'w925', '10kweightg': 'w9', '925weightg': 'w925' }).forEach(([k, v]) => KEYS.set(k, v));
['9K', '14K', '18K', 'Silver'].forEach((m) => {
  const n = m === 'Silver' ? '925' : m.slice(0, -1);
  KEYS.set(plain(`${m} weight`), `w${n}`);
  KEYS.set(plain(`${m} price`), `p${n}`);
});

export interface ImportRow {
  line: number;
  sku: string;
  name: string;
  /** Ready to save, photos not included yet; null when something must be fixed first. */
  draft: AdminProductDraft | null;
  problems: string[];
  notes: string[];
  /** Asked for in the Photos column; empty = find them by the style number. */
  photoNames: string[];
  /** Links in the Photos column: saved as they are, nothing is uploaded. */
  photoLinks: string[];
  prices: number[];
}

export interface ImportFile {
  rows: ImportRow[];
  /** Something is wrong with the whole file. */
  problem?: string;
  unknownColumns: string[];
}

export interface ImportSetup {
  options: ReferenceOptions;
  rates: JewelleryRates | null;
  blank: AdminVariant;
  usedSkus: string[];
  usedSlugs: string[];
}

export const MAX_ROWS = 300;
const list = (s: string) => s.split(/[,;|\n]/).map((x) => x.trim()).filter(Boolean);
const isLink = (s: string) => /^(https?:\/\/|\/media\/)/i.test(s);
const nameOf = (m: MetalOption) => (isSilver(m.metalTypeName) ? 'Silver 925' : `${m.purityName} ${m.metalTypeName}`);
const fieldOf = (m: MetalOption) => (isSilver(m.metalTypeName) ? '925' : String(karatOf(m.purityName) ?? ''));

/** "Yellow Gold" → 3 metals, "14K" → 3 metals, "14K Rose" → 1, "Silver" → 1. */
function metalsFor(text: string, metals: MetalOption[]): MetalOption[] {
  const words = text.toLowerCase().replace(/(\d+)\s*(k|kt|ct)\b/g, ' $1k ').split(/[^a-z0-9]+/).filter(Boolean);
  const known = /^(9k|14k|18k|yellow|rose|white|gold|silver|925|sterling)$/;
  if (!words.length || !words.every((w) => known.test(w))) return [];
  const silver = words.some((w) => w === 'silver' || w === '925' || w === 'sterling');
  if (silver) return words.some((w) => /k$|yellow|rose|white|gold/.test(w)) ? [] : metals.filter((m) => isSilver(m.metalTypeName));
  const karats = words.filter((w) => /k$/.test(w));
  const colors = words.filter((w) => /yellow|rose|white/.test(w));
  return metals.filter((m) => !isSilver(m.metalTypeName) && (!karats.length || karats.includes(m.purityName.toLowerCase())) && (!colors.length || colors.includes(colourOf(m).toLowerCase())));
}

/** "1,200.50" or "₹ 1200" → number; null when empty; NaN when it is not a number. */
function numberIn(text: string): number | null {
  const t = text.replace(/[₹\s]|(?:grams?|gms?|g|carats?|cts?|ct)\.?$/gi, '');
  if (!t) return null;
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  return /^\d{1,3}(,\d{2,3})+(\.\d+)?$/.test(t) && /,\d{3}(\.\d+)?$/.test(t) ? Number(t.replace(/,/g, '')) : NaN;
}

const pick = (choices: string[], value: string) => choices.find((c) => plain(c) === plain(value));

function readRow(get: (key: string) => string, line: number, setup: ImportSetup): ImportRow {
  const { options, rates, blank } = setup;
  const metals = inOrder(options.metals);
  const problems: string[] = [];
  const notes: string[] = [];
  const heading = (key: string) => IMPORT_COLUMNS.find((c) => c.key === key)?.heading ?? key;
  const sku = get('sku');
  const name = get('name');
  if (!sku) problems.push('SKU is empty');
  if (!name) problems.push('Name is empty');
  ([['sku', 100], ['name', 200], ['type', 60], ['badge', 50]] as const).forEach(([k, max]) => get(k).length > max && problems.push(`${heading(k)} is too long (at most ${max} letters)`));

  const wanted = plain(get('category'));
  const category = options.categories.find((c) => [c.name, c.slug].some((n) => plain(n) === wanted || plain(n) === `${wanted}s`));
  if (!wanted) problems.push('Category is empty');
  else if (!category) problems.push(`Category “${get('category')}” does not exist. Use ${options.categories.map((c) => c.name).join(', ')}`);

  const amount = (key: string, zeroOk = false): number | null => {
    const n = numberIn(get(key));
    if (n === null || (n > 0 || (zeroOk && n === 0))) return n;
    problems.push(`${heading(key)}: “${get(key)}” must be a number${zeroOk ? '' : ' above 0'}`);
    return null;
  };
  const weight: Record<string, number | null> = {};
  const price: Record<string, number | null> = {};
  ['9', '14', '18', '925'].forEach((k) => {
    weight[k] = amount(`w${k}`);
    price[k] = amount(`p${k}`);
  });
  const pieces = amount('pieces', true) ?? 0;
  const carat = amount('carat', true) ?? 0;
  if (!Number.isInteger(pieces)) problems.push('Diamond pieces must be a whole number');
  if (pieces > 0 !== carat > 0 && !problems.some((p) => p.startsWith('Diamond pieces') || p.startsWith('Total diamond'))) problems.push(pieces > 0 ? 'Total diamond weight is empty' : 'Diamond pieces is empty');

  const choice = (key: string, choices: string[]) => {
    const value = get(key);
    const found = pick(choices, value);
    if (value && !found) notes.push(`${heading(key)} “${value}” is not a usual value. Please check it`);
    return found ?? value;
  };
  const stones = { diamondPieces: pieces, diamondWeight: carat, diamondShape: choice('shape', DIAMOND_SHAPES), diamondColour: choice('colour', DIAMOND_COLOURS), diamondClarity: choice('clarity', DIAMOND_CLARITIES) };

  // Metals
  const silverPriced = silverReady(rates) || price['925'] !== null;
  let chosen: MetalOption[];
  if (get('metals') && !/^(all|every)( metals?)?$/i.test(get('metals'))) {
    const picked = new Set<MetalOption>();
    list(get('metals')).forEach((part) => {
      const found = metalsFor(part, metals);
      if (!found.length) problems.push(`Metals: “${part}” is not known. Write for example 14K Rose Gold, White Gold or Silver`);
      found.forEach((m) => picked.add(m));
    });
    chosen = metals.filter((m) => picked.has(m));
  } else {
    chosen = metals.filter((m) => !isSilver(m.metalTypeName) || silverPriced);
    if (!silverPriced && weight['925'] !== null) notes.push('Silver is left out: set the silver rate and making charge in Admin → Pricing first');
  }

  // An empty weight is an estimate from another metal: 14K first, it is the usual one.
  const source = ['14', '18', '9', '925'].map((k) => (weight[k] ? metals.find((m) => fieldOf(m) === k) : undefined)).find(Boolean);
  if (!source && !problems.some((p) => p.includes('weight (g)'))) problems.push('No metal weight. Fill at least one of the weight columns');
  const variants: AdminVariant[] = chosen.map((m) => {
    const k = fieldOf(m);
    const own = price[k];
    return {
      ...blank, ...stones, id: null,
      metalTypeId: m.metalTypeId, metalTypeName: m.metalTypeName, purityId: m.purityId, purityName: m.purityName, metalColour: colourOf(m),
      metalWeight: weight[k] ?? (source ? estimateWeight(weight[fieldOf(source)] as number, source, m) : null),
      priceCalculationMode: own === null ? 'CALCULATED' : 'MANUAL', sellingPrice: own,
    };
  });
  const guessed = [...new Set(chosen.filter((m) => !weight[fieldOf(m)]).map((m) => (isSilver(m.metalTypeName) ? 'silver' : m.purityName)))];
  if (source && guessed.length) notes.push(`Estimated weight: ${guessed.join(', ')}`);

  // Prices
  const prices: number[] = [];
  const reasons = new Set<string>();
  variants.forEach((v, i) => {
    if (v.sellingPrice) prices.push(v.sellingPrice);
    else if (source) {
      const calc = rates ? calculatePrice(rates, { metal: chosen[i].metalTypeName, purity: chosen[i].purityName, metalWeight: v.metalWeight, diamondWeight: carat }) : null;
      if (calc?.ok) prices.push(calc.price.total);
      else reasons.add(`${nameOf(chosen[i])} has no price: ${calc ? calc.reason.replace(/^S/, 's') : 'the rates could not be loaded'} in Admin → Pricing`);
    }
  });
  if (reasons.size) problems.push([...reasons][0]);

  // Main metal
  let main = chosen.find((m) => nameOf(m) === '14K Yellow Gold') ?? chosen.find((m) => m.purityName === '14K') ?? chosen[0];
  if (get('main')) {
    const found = metalsFor(get('main'), chosen);
    if (found.length) main = found.find((m) => m.purityName === '14K') ?? found[0];
    else problems.push(`Main metal “${get('main')}” is not one of this product’s metals`);
  }

  const statusText = get('status').toLowerCase();
  const status: ProductLifecycle | undefined = !statusText ? 'draft' : (['draft', 'active'] as const).find((s) => s === statusText);
  if (!status) problems.push(`Status “${get('status')}”: write Draft or Active`);

  const photos = list(get('photos'));
  const photoLinks = photos.filter(isLink);
  photoLinks.forEach((link) => {
    const color = colorInAddress(link);
    if (/^http:/i.test(link)) problems.push(`Photo link “${link}” must start with https://`);
    else if (!/\.(jpe?g|png|webp|mp4|webm)([?#]|$)/i.test(link)) problems.push(`Photo link “${link}” must end with .jpg, .png, .webp, .mp4 or .webm`);
    else if (color && !chosen.some((m) => colourOf(m) === color)) problems.push(`Photo link “${link}”: this product is not made in ${color === 'Silver' ? 'silver' : `${color.toLowerCase()} gold`}`);
  });

  const tags = [...new Set(list(get('tags')).map(toTag).filter(Boolean))];
  const row: ImportRow = { line, sku, name, draft: null, problems, notes, photoNames: photos.filter((p) => !isLink(p)), photoLinks, prices };
  if (problems.length || !category || !status || !main) return row;

  const draft: AdminProductDraft = {
    sku, name, shortDescription: '', description: '', categoryId: category.id, productType: get('type'), badge: get('badge'), status, tags,
    variants: arrange(variants, options.metals, main.purityId), images: [], seo: null,
  };
  const written = autoDescription(draft, options);
  draft.shortDescription = written.slice(0, 300);
  draft.description = get('description') || written;
  draft.seo = { urlSlug: slugify(name), seoTitle: autoSeoTitle(draft, options), metaDescription: autoSeoDescription(draft, options), metaKeywords: '', canonicalUrl: '' };
  return { ...row, draft };
}

/** Reads the whole file. Nothing is saved here. */
export function readProductFile(text: string, setup: ImportSetup): ImportFile {
  const [head, ...body] = parseCsv(text);
  if (!head) return { rows: [], unknownColumns: [], problem: 'The file is empty.' };
  const keys = head.cells.map((h) => KEYS.get(plain(h)));
  const missing = IMPORT_COLUMNS.filter((c) => c.need === 'Required' && !keys.includes(c.key)).map((c) => c.heading);
  if (missing.length) return { rows: [], unknownColumns: [], problem: `The first row must hold the column names. Missing: ${missing.join(', ')}. Download the template and use its first row.` };
  const unknownColumns = head.cells.filter((h, i) => h && !keys[i]);
  const twice = keys.find((k, i) => k && keys.indexOf(k) !== i);
  if (twice) return { rows: [], unknownColumns, problem: `The column “${IMPORT_COLUMNS.find((c) => c.key === twice)?.heading}” is in the file twice.` };

  const rows = body.map(({ line, cells }) => readRow((key) => cells[keys.indexOf(key)] ?? '', line, setup)).filter((r) => !/^example/i.test(r.sku));
  if (!rows.length) return { rows, unknownColumns, problem: 'There are no products in the file yet. The example row is not imported.' };
  if (rows.length > MAX_ROWS) return { rows: [], unknownColumns, problem: `The file has ${rows.length} products. Please import at most ${MAX_ROWS} at a time.` };

  const used = new Set(setup.usedSkus.map((s) => s.toLowerCase()));
  const inFile = new Map<string, number>();
  const slugs = new Set(setup.usedSlugs);
  rows.forEach((r) => {
    const sku = r.sku.toLowerCase();
    const before = inFile.get(sku);
    if (sku && used.has(sku)) r.problems.push('This SKU is already in your products');
    else if (sku && before) r.problems.push(`The same SKU as row ${before}`);
    if (sku && !before) inFile.set(sku, r.line);
    if (r.problems.length) r.draft = null;
    if (r.draft?.seo) {
      // Two products with one name: the second web address also gets the style number.
      const plainSlug = r.draft.seo.urlSlug;
      const slug = !plainSlug || slugs.has(plainSlug) ? slugify(`${r.name} ${r.sku}`) : plainSlug;
      r.draft.seo.urlSlug = slug;
      slugs.add(slug);
    }
  });
  return { rows, unknownColumns };
}

const stem = (file: string) => file.toLowerCase().replace(/^.*[\\/]/, '').replace(/\.[a-z0-9]+$/, '').trim();

/**
 * The chosen files that belong to a row, in order, and the names from the Photos column that were not chosen.
 * Found by the style number at the start of the name. Drawings and 3D files, and photos of a color the product is not made in, are left out.
 */
export function photosFor<F extends { name: string }>(row: Pick<ImportRow, 'sku' | 'photoNames' | 'draft'>, files: F[]): { files: F[]; missing: string[] } {
  if (row.photoNames.length) {
    const found = row.photoNames.map((n) => files.find((f) => f.name.toLowerCase() === n.toLowerCase().replace(/^.*[\\/]/, '')) ?? files.find((f) => stem(f.name) === stem(n)));
    return { files: found.filter((f): f is F => Boolean(f)), missing: row.photoNames.filter((_, i) => !found[i]) };
  }
  return { files: inItsColors(row, files.filter((f) => belongsTo(readFileName(f.name).label, row.sku))), missing: [] };
}

/** The links of a row as photos and videos, each with the gold color from its name. */
export const linkedMedia = (row: Pick<ImportRow, 'photoLinks'>, metals: MetalOption[]): AdminMedia[] =>
  row.photoLinks.map((imageUrl) => {
    const color = colorInAddress(imageUrl);
    return { id: null, variantId: null, metalTypeId: (color && metals.find((m) => colourOf(m) === color)?.metalTypeId) || null, imageUrl, altText: '', displayOrder: 1, primary: false, mediaType: /\.(mp4|webm)([?#]|$)/i.test(imageUrl) ? 'VIDEO' : 'IMAGE', thumbnailUrl: '' };
  });

/** Website files of one product in order, the main metal's color first. */
export function inItsColors<F extends { name: string }>(row: Pick<ImportRow, 'draft'>, files: F[]): F[] {
  const colors = row.draft?.variants.map((v) => v.metalColour);
  return forWebsite(files, colors?.[0] as FileColor | undefined).filter((f) => {
    const { color } = readFileName(f.name);
    return !color || !colors || colors.includes(color);
  });
}
