import { describe, expect, it } from 'vitest';
import { normalizeProduct } from '@/lib/catalog/normalizeProduct';
import { productHref } from '@/lib/catalog/product';
import { queryProducts } from '@/lib/catalog/productQuery';
import type { ApiProduct, Product } from '@/lib/types/product';

const metals = ['14K Yellow Gold', '9K Rose Gold', '14K Rose Gold', '14K White Gold'];
const ring = (id: number, tags: string[]) =>
  normalizeProduct({ id, slug: `r${id}`, name: `Ring ${id}`, type: 'Ring', metal: metals[0], price: 96, currency: 'INR', category: 'rings', tags,
    variants: metals.map((metal, i) => ({ id: i + 1, metal, size: null, price: 96 * (i + 1), currency: 'INR' })),
    media: metals.map((m, i) => ({ mediaType: 'IMAGE', url: `/${id}-${i}.webp`, variantId: i + 1, displayOrder: i, primary: i === 0 })) } as unknown as ApiProduct, { INR: 96 });
const shop = (all: Product[]) => async (tag?: string) => (tag ? all.filter((p) => p.collection === tag || p.tags?.includes(tag)) : all);

describe('gold color pages', () => {
  const load = shop([ring(1, ['wedding-rings']), ring(2, ['engagement-rings'])]);
  it('Rose Gold Engagement Rings: only engagement rings, in rose gold and the main karat', async () => {
    const [p, ...more] = await queryProducts(load, { tag: 'engagement-rose-gold' });
    expect([more.length, p.id, p.metal, p.price, p.image, productHref(p)]).toEqual([0, '2', '14K Rose Gold', 3, '/2-1.webp', '/product/r2?metal=14K%20Rose%20Gold']);
  });
  it('every ring while no ring is tagged; other pages stay in the main metal', async () => {
    expect((await queryProducts(shop([ring(1, []), ring(2, [])]), { tag: 'wedding-white-gold' })).map((p) => p.metal)).toEqual(['14K White Gold', '14K White Gold']);
    expect((await queryProducts(load, { tag: 'wedding-rings' })).map((p) => [p.id, p.metal])).toEqual([['1', '14K Yellow Gold']]);
  });
  it('Rose Gold in the Jewelry menu shows rose gold', async () => {
    expect((await queryProducts(load, { metals: ['9K Rose Gold', '14K Rose Gold', '18K Rose Gold'] })).map((p) => p.metal)).toEqual(['14K Rose Gold', '14K Rose Gold']);
  });
});
