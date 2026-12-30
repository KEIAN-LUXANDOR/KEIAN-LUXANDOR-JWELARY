import { describe, expect, it } from 'vitest';
import { normalizeProduct } from '@/lib/catalog/normalizeProduct';
import { plainDescription } from '@/lib/catalog/plainDescription';
import { METAL_CATEGORIES } from '@/config/categories';
import { insideWidth, sizeText } from '@/lib/catalog/ringSize';
import { applyFilters, byKarat, colorPhotos, colorsOf, descriptionFor, imageFor, mediaFor, metalInColor, metalLabel, nameFor, metalOptions, otherPhoto, priceFor, productHref, priceFrom, RING_SIZES, sizesFor } from '@/lib/catalog/product';
import { searchIn } from '@/lib/catalog/search';
import { shipByText } from '@/lib/shop/shipDate';
import { INFO_PAGES } from '@/config/infoPages';
import type { ApiProduct } from '@/lib/types/product';

const make = (p: Partial<ApiProduct>) => normalizeProduct({ id: 1, name: '14K Yellow Gold Lab-Grown Diamond Ring', type: 'Ring', metal: '14K Yellow Gold', price: 96000, currency: 'INR', category: 'rings', ...p }, { INR: 96 });
const v = (metal: string, size: string | null, price: number, compareAtPrice?: number) => ({ metal, size, price, currency: 'INR', compareAtPrice });

const sized = make({ variants: [v('14K Yellow Gold', '6', 96000), v('14K Yellow Gold', '8', 144000)] });
const plain = make({ id: 2, variants: [v('14K Yellow Gold', null, 96000, 120000), v('14K White Gold', null, 105600)] });

describe('price per size (same rule as OrderService.chooseVariant)', () => {
  it('uses the exact size, and offers only the sizes entered', () => {
    expect(priceFor(sized, '14K Yellow Gold', '8')).toBe(1500);
    expect(priceFrom(sized, '14K Yellow Gold')).toEqual({ price: 1000, varies: true });
    expect(sizesFor(sized, '14K Yellow Gold')).toEqual(['6', '8']);
  });
  it('one price for every size offers all US ring sizes, 3 to 13', () => {
    expect(priceFor(plain, '14K White Gold', '11')).toBe(1100);
    expect(sizesFor(plain, '14K Yellow Gold')).toEqual(RING_SIZES);
    expect([RING_SIZES[0], RING_SIZES.at(-1)]).toEqual(['3', '13']);
    expect(plain.compareAtPrice).toBe(1250);
  });
});

it('filters by any metal of the piece', () => {
  expect(applyFilters([sized, plain], { metals: ['14K White Gold'], prices: [], sort: 'featured' }).map((p) => p.id)).toEqual([plain.id]);
});

it('9K gold shows on the metal pages and in the filter, lowest karat first', () => {
  const nine = make({ id: 9, metal: '9K Yellow Gold', variants: [v('9K Yellow Gold', null, 48000)] });
  expect(METAL_CATEGORIES.gold.metals).toContain('9K Yellow Gold');
  expect(metalOptions([plain, nine])).toEqual(['9K Yellow Gold', '14K White Gold', '14K Yellow Gold']);
});

it('metals go 9K, 14K, 18K, silver', () => {
  expect(['925 Silver', '18K Rose Gold', '9K Rose Gold', '14K Rose Gold'].sort(byKarat)).toEqual(['9K Rose Gold', '14K Rose Gold', '18K Rose Gold', '925 Silver']);
});

it('a piece in 14K and 9K: list and description follow the chosen metal', () => {
  const both = make({ slug: 'ring', description: 'A ring crafted in 14K yellow gold totaling 2.17 g, set with 14 lab-grown diamonds totaling 2.30 ct.', variants: [{ ...v('14K Yellow Gold', null, 96000), metalWeight: 2.17 }, { ...v('9K Yellow Gold', null, 48000), metalWeight: 1.91 }] });
  const [card] = applyFilters([both], { metals: ['9K Yellow Gold'], prices: [], sort: 'featured' });
  expect([card.name, card.price, productHref(card)]).toEqual(['9K Yellow Gold Lab-Grown Diamond Ring', 500, '/product/ring?metal=9K%20Yellow%20Gold']);
  expect(applyFilters([both], { metals: [], prices: [], sort: 'featured' })[0].name).toContain('14K');
  expect(descriptionFor(both, '9K Yellow Gold')).toBe('Ring in 9K yellow gold, 1.91 g, with 14 lab-grown diamonds, 2.30 ct in total.');
  expect(descriptionFor(both, '14K Yellow Gold')).toBe('Ring in 14K yellow gold, 2.17 g, with 14 lab-grown diamonds, 2.30 ct in total.');
});

it('a piece in every metal: colors, karats, names and descriptions', () => {
  const list = ['14K Yellow Gold', '9K Yellow Gold', '18K Rose Gold', '14K Rose Gold', '18K White Gold', '925 Silver'];
  const all = make({ description: 'Ring in 14K yellow gold, 3.00 g, with one 1.00 ct lab-grown diamond.', variants: list.map((m, i) => ({ ...v(m, null, 96000), metalWeight: 3 + i })) });
  expect(colorsOf(list).map((c) => [c.color, c.metals.length])).toEqual([['Yellow Gold', 2], ['Rose Gold', 2], ['White Gold', 1], ['Silver', 1]]);
  expect(metalInColor(list, 'Rose Gold', '14K Yellow Gold')).toBe('14K Rose Gold');
  expect(metalInColor(list, 'White Gold', '14K Yellow Gold')).toBe('18K White Gold');
  expect(metalInColor(list, 'Yellow Gold', '925 Silver')).toBe('9K Yellow Gold');
  expect(descriptionFor(all, '18K Rose Gold')).toBe('Ring in 18K rose gold, 5.00 g, with one 1.00 ct lab-grown diamond.');
  expect(descriptionFor(all, '925 Silver')).toBe('Ring in 925 sterling silver, 8.00 g, with one 1.00 ct lab-grown diamond.');
  expect(nameFor(all, '925 Silver')).toBe('925 Silver Lab-Grown Diamond Ring');
  expect([metalLabel('925 Silver'), metalLabel('9K Rose Gold')]).toEqual(['Silver 925', '9K Rose Gold']);
  expect(METAL_CATEGORIES.silver.metals).toContain('925 Silver');
});

it('older automatic sentences become short, texts by staff stay', () => {
  expect(plainDescription('A pair of earrings crafted in 18K white gold totaling 1.83 g, set with 2 lab-grown diamonds totaling 2.00 ct.')).toBe('Pair of earrings in 18K white gold, 1.83 g, with 2 lab-grown diamonds, 2.00 ct in total.');
  expect(plainDescription('A ring crafted in 14K white gold totaling 2.20 g, set with a single 1.21 ct lab-grown diamond.')).toBe('Ring in 14K white gold, 2.20 g, with one 1.21 ct lab-grown diamond.');
  expect(plainDescription('Our own text about a ring.')).toBe('Our own text about a ring.');
});

describe('photos of the chosen color', () => {
  const m = (url: string, variantId: number | null, primary = false) => ({ url, variantId, mediaType: 'IMAGE', primary });
  const ids = [{ id: 1, ...v('14K Yellow Gold', null, 1) }, { id: 2, ...v('14K Rose Gold', null, 1) }, { id: 3, ...v('14K White Gold', null, 1) }, { id: 4, ...v('925 Silver', null, 1) }];
  const p = make({ variants: ids, media: [m('y1', 1, true), m('r1', 2), m('w1', 3), m('all', null)] });
  const shown = (metal: string, x = p) => mediaFor(x, metal).map((i) => i.src).join(' ');
  it('shows its own photos, then those for every color; silver borrows white gold', () => {
    expect([shown('14K Yellow Gold'), shown('9K Rose Gold'), shown('925 Silver')]).toEqual(['y1 all', 'r1 all', 'w1 all']);
    expect([imageFor(p, '14K Rose Gold'), imageFor(p, '925 Silver')]).toEqual(['r1', 'w1']);
  });
  it('metal buttons show the piece in every color, or circles when a color has no photo', () => {
    expect(colorPhotos(p, ['Yellow Gold', 'Rose Gold', 'White Gold', 'Silver'])).toEqual(['y1', 'r1', 'w1', 'w1']);
    expect(colorPhotos(p, ['Yellow Gold', 'Two-Tone Gold'])).toBeNull();
  });
  it('without a color on the photos nothing changes', () => {
    const old = make({ variants: ids, media: [m('a', null), m('b', null, true)] });
    expect([shown('14K Rose Gold', old), imageFor(old, '14K Rose Gold')]).toEqual(['a b', 'b']);
  });
  it('lists show another side of the same color under the mouse, or nothing with one photo', () => {
    const two = make({ variants: ids, media: [m('y1', 1), m('y2', 1), m('y3', 1), m('y4', 1, true), m('r1', 2)] });
    expect([otherPhoto(two), otherPhoto(make({ variants: ids, media: [m('y1', 1, true), m('r1', 2)] }))]).toEqual(['y2', undefined]);
  });
  it('a color without photos shows those of the main metal', () => {
    expect(shown('14K Rose Gold', make({ variants: ids, media: [m('y1', 1, true), m('w1', 3)] }))).toBe('y1');
  });
});

describe('ring sizes', () => {
  it('writes halves and quarters and knows the inside width', () => {
    expect(['6', '6.5', '7.25', '10.75', 'One size'].map(sizeText)).toEqual(['6', '6½', '7¼', '10¾', 'One size']);
    expect([insideWidth('7')?.toFixed(1), insideWidth('One size'), insideWidth('')]).toEqual(['17.3', null, null]);
  });
});

describe('search', () => {
  const earrings = make({ id: 3, name: '18K Rose Gold Lab-Grown Diamond Earrings', type: 'Earrings', metal: '18K Rose Gold', category: 'earrings' });
  const bracelet = make({ id: 4, name: 'Tennis Bracelet', type: 'Bracelet', category: 'bracelets' });
  const all = [plain, earrings, bracelet];
  const ids = (q: string) => searchIn(all, q).map((p) => p.id);
  it('"ring" does not find earrings', () => expect(ids('rings')).toEqual(['2']));
  it('knows other words', () => {
    expect(ids('engagement ring')).toEqual(['2']);
    expect(ids('wedding band')).toEqual(['2']);
    expect(ids('lab grown')).toEqual(['2', '3']);
  });
  it('forgives typing mistakes', () => {
    expect(ids('braclet')).toEqual(['4']);
    expect(ids('earings')).toEqual(['3']);
  });
  it('finds nothing for what we do not have', () => expect(ids('ruby')).toEqual([]));
});

it('every info page has a title, an intro, a Google text of at most 160 characters and content', () => {
  Object.values(INFO_PAGES).forEach((p) => {
    expect(p.intro && p.title).toBeTruthy();
    expect(p.description.length).toBeLessThanOrEqual(160);
    expect(p.sections.length + (p.groups?.length ?? 0)).toBeGreaterThan(0);
  });
});

it('ships-by date skips weekends and holidays', () => {
  expect(shipByText(new Date(2026, 11, 23))).toBe('Thu, Jan 14');
});
