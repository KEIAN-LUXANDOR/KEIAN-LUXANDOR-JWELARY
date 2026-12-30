import { describe, expect, it } from 'vitest';
import { arrange, colourOf, estimateWeight, everyMetal, fitsTable, inOrder, versionFor } from '@/lib/admin/products/metalChoice';
import { newVariant } from '@/components/admin/products/ProductEditor';
import type { JewelleryRates } from '@/lib/types/adminPricing';

const gold = ['White Gold', 'Yellow Gold', 'Rose Gold'].flatMap((metalTypeName, t) => ['18K', '9K', '14K'].map((purityName, p) => ({ metalTypeId: t + 1, metalTypeName, purityId: t * 10 + p + 1, purityName })));
const silver = { metalTypeId: 4, metalTypeName: 'Silver', purityId: 99, purityName: '925' };
const metals = [silver, ...gold];
const id = (name: string) => metals.find((m) => `${m.purityName} ${m.metalTypeName}` === name)!;
const rates = { gold24kRatePerGram: 10000, silver925RatePerGram: 100, diamondRatePerCarat: 20000, goldMakingChargePerGram: 1000, silverMakingChargePerGram: 200 } as JewelleryRates;

describe('metals table', () => {
  it('goes yellow, rose, white in 9K, 14K, 18K, then silver', () => {
    expect(inOrder(metals).map((m) => `${m.purityName} ${m.metalTypeName}`)).toEqual([...['Yellow', 'Rose', 'White'].flatMap((c) => ['9K', '14K', '18K'].map((k) => `${k} ${c} Gold`)), '925 Silver']);
    expect(colourOf(id('14K Rose Gold'))).toBe('Rose');
  });
  it('a new product starts with every metal; silver only when it can have a price', () => {
    expect(everyMetal(metals, rates, newVariant())).toHaveLength(10);
    expect(everyMetal(metals, { ...rates, silver925RatePerGram: null }, newVariant())).toHaveLength(9);
    expect(arrange(everyMetal(metals, rates, newVariant()), metals, id('14K White Gold').purityId)[0].purityName + ' ' + arrange(everyMetal(metals, rates, newVariant()), metals, id('14K White Gold').purityId)[0].metalColour).toBe('14K White');
  });
  it('the same karat in another color gets the same weight and price, other metals an estimate', () => {
    const saved = { ...versionFor(id('14K White Gold'), [], metals, newVariant()), id: 5, metalWeight: 6.19, priceCalculationMode: 'MANUAL' as const, sellingPrice: 114378, diamondPieces: 105, diamondWeight: 2.99 };
    expect(versionFor(id('14K Rose Gold'), [saved], metals, newVariant())).toMatchObject({ id: null, metalWeight: 6.19, sellingPrice: 114378, priceCalculationMode: 'MANUAL', diamondPieces: 105, metalColour: 'Rose' });
    expect(versionFor(id('18K Rose Gold'), [saved], metals, newVariant())).toMatchObject({ metalWeight: 7.33, priceCalculationMode: 'CALCULATED' });
    expect(estimateWeight(13, id('14K White Gold'), silver)).toBe(10.4);
  });
  it('sizes, two-tone gold and different diamonds need the full form', () => {
    const a = versionFor(id('14K White Gold'), [], metals, newVariant());
    const b = versionFor(id('18K White Gold'), [], metals, newVariant());
    expect(fitsTable([a, b])).toBe(true);
    expect([fitsTable([a, { ...b, size: '6' }]), fitsTable([{ ...a, metalColour: 'Yellow-White' }]), fitsTable([a, { ...b, diamondPieces: 3 }]), fitsTable([a, a]), fitsTable([newVariant()])]).toEqual([false, false, false, false, false]);
  });
});
