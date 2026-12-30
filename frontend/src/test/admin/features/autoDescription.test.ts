import { describe, expect, it } from 'vitest';
import { autoDescription, isAutoDescription } from '@/lib/admin/products/autoDescription';
import { newVariant } from '@/components/admin/products/ProductEditor';
import type { AdminVariant, ReferenceOptions } from '@/lib/types/adminProduct';

const options: ReferenceOptions = {
  categories: [{ id: 1, name: 'Rings', slug: 'rings' }, { id: 2, name: 'Earrings', slug: 'earrings' }, { id: 9, name: 'Brooches', slug: 'brooches' }],
  metals: [
    { metalTypeId: 3, metalTypeName: 'White Gold', purityId: 3, purityName: '14K' },
    { metalTypeId: 1, metalTypeName: 'Yellow Gold', purityId: 4, purityName: '18K' },
    { metalTypeId: 4, metalTypeName: 'Silver', purityId: 7, purityName: '925' },
  ],
};
const v = (x: Partial<AdminVariant>): AdminVariant => ({ ...newVariant(), purityId: 3, metalWeight: 3.2, diamondPieces: 10, diamondWeight: 0.72, ...x });
const text = (categoryId: number | null, ...variants: AdminVariant[]) => autoDescription({ categoryId, variants }, options);

describe('autoDescription', () => {
  it('writes gold and diamond totals', () => {
    expect(text(2, v({}))).toBe('Pair of earrings in 14K white gold, 3.20 g, with 10 diamonds, 0.72 ct in total.');
  });
  it('handles one diamond, no diamonds, silver and two-tone', () => {
    expect(text(1, v({ diamondPieces: 1, diamondWeight: 2.06 }))).toBe('Ring in 14K white gold, 3.20 g, with one 2.06 ct diamond.');
    expect(text(9, v({ purityId: 7, diamondPieces: 0 }))).toBe('Piece in 925 sterling silver, 3.20 g.');
    expect(text(1, v({ metalColour: 'Yellow-White', metalWeight: null }))).toBe('Ring in 14K two-tone yellow and white gold, with 10 diamonds, 0.72 ct in total.');
  });
  it('is about the first metal when there are several', () => {
    expect(text(1, v({}), v({ purityId: 4, metalWeight: 4 }))).toBe('Ring in 14K white gold, 3.20 g, with 10 diamonds, 0.72 ct in total.');
  });
  it('waits for a category and metal', () => {
    expect(text(null, v({}))).toBe('');
    expect(text(1, v({ purityId: null }))).toBe('');
  });
  it('recognises its own sentence, old and new, but not hand-written text', () => {
    const d = { categoryId: 1, variants: [v({})] };
    expect(isAutoDescription('A ring crafted in 14K white gold, set with 10 diamonds totalling 0.72 ct.', d, options)).toBe(true);
    expect(isAutoDescription(text(1, v({})), d, options)).toBe(true);
    expect(isAutoDescription('Our favourite ring.', d, options)).toBe(false);
  });
});
