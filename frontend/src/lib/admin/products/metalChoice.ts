// "Metals" table in Admin → Add / Edit product: one product, every metal it is made in, chosen at once.
// Yellow, rose and white gold in 9K, 14K and 18K, then silver 925 (the metals come from the database).
import { isSilver, karatOf } from '@/lib/admin/pricing/calculate';
import type { JewelleryRates } from '@/lib/types/adminPricing';
import type { AdminVariant, ReferenceOptions } from '@/lib/types/adminProduct';

export type MetalOption = ReferenceOptions['metals'][number];

const ORDER = ['yellow', 'rose', 'white', 'silver'];
const place = (m: MetalOption) => {
  const i = ORDER.findIndex((w) => m.metalTypeName.toLowerCase().includes(w));
  return (i < 0 ? ORDER.length : i) * 100 + (karatOf(m.purityName) ?? 0);
};

/** Yellow 9K, 14K, 18K · Rose … · White … · Silver 925. */
export const inOrder = (metals: MetalOption[]): MetalOption[] => [...metals].sort((a, b) => place(a) - place(b));

/** "Yellow Gold" → "Yellow": saved with the metal, so nobody has to type it. */
export const colourOf = (m: MetalOption): string => {
  const w = m.metalTypeName.split(' ')[0];
  return ['Yellow', 'Rose', 'White', 'Silver'].includes(w) ? w : '';
};

/** Grams per cm³: the same piece weighs less in 9K than in 18K. Only for estimates. */
const heaviness = (m: MetalOption): number | null => (isSilver(m.metalTypeName) ? 10.4 : ({ 9: 11.1, 14: 13, 18: 15.4 } as Record<number, number>)[karatOf(m.purityName) ?? 0] ?? null);

export function estimateWeight(grams: number, from: MetalOption, to: MetalOption): number | null {
  const [a, b] = [heaviness(from), heaviness(to)];
  return a && b && grams > 0 ? Math.round((grams / a) * b * 100) / 100 : null;
}

/** Silver has a price only after its rate and making charge are set in Admin → Pricing. */
export const silverReady = (rates: JewelleryRates | null): boolean => rates?.silver925RatePerGram != null && rates.silverMakingChargePerGram != null;

const STONES = ['diamondPieces', 'diamondWeight', 'diamondShape', 'diamondColour', 'diamondClarity'] as const;
export type Stones = Pick<AdminVariant, (typeof STONES)[number]>;
export const stonesOf = (v: AdminVariant): Stones => ({ diamondPieces: v.diamondPieces, diamondWeight: v.diamondWeight, diamondShape: v.diamondShape, diamondColour: v.diamondColour, diamondClarity: v.diamondClarity });

/** The table fits when every version is one metal with the same diamonds. Own sizes, two-tone gold or other diamonds need the full form. */
export function fitsTable(variants: AdminVariant[]): boolean {
  const same = (k: (typeof STONES)[number]) => variants.every((v) => (v[k] || null) === (variants[0][k] || null));
  const purities = variants.map((v) => v.purityId);
  return variants.length === 0 || (purities.every(Boolean) && new Set(purities).size === purities.length && variants.every((v) => !v.size?.trim() && v.metalColour !== 'Yellow-White') && STONES.every(same));
}

/**
 * The version for a metal that was just ticked. The same karat in another colour has the same weight and price, so they are copied;
 * otherwise the weight is an estimate from another metal and the price comes from the rates.
 */
export function versionFor(metal: MetalOption, variants: AdminVariant[], metals: MetalOption[], blank: AdminVariant): AdminVariant {
  const optionOf = (v: AdminVariant) => metals.find((m) => m.purityId === v.purityId);
  const weighed = variants.filter((v) => (v.metalWeight ?? 0) > 0);
  const twin = weighed.find((v) => optionOf(v)?.purityName === metal.purityName);
  const source = twin ?? weighed[0];
  const from = source && optionOf(source);
  return {
    ...blank,
    ...(variants[0] ? stonesOf(variants[0]) : {}),
    id: null,
    metalTypeId: metal.metalTypeId, metalTypeName: metal.metalTypeName, purityId: metal.purityId, purityName: metal.purityName,
    metalColour: colourOf(metal),
    size: '',
    metalWeight: twin ? twin.metalWeight : from ? estimateWeight(source.metalWeight as number, from, metal) : null,
    ...(twin ? { priceCalculationMode: twin.priceCalculationMode, sellingPrice: twin.sellingPrice, compareAtPrice: twin.compareAtPrice } : {}),
  };
}

/** A new product starts with every metal ticked. Silver only when it can have a price. */
export const everyMetal = (metals: MetalOption[], rates: JewelleryRates | null, blank: AdminVariant): AdminVariant[] =>
  inOrder(metals).filter((m) => !isSilver(m.metalTypeName) || silverReady(rates)).map((m) => versionFor(m, [], metals, blank));

/** Saved versions keep their place; of the new ones the main metal comes first (the shop shows the first one). */
export function arrange(variants: AdminVariant[], metals: MetalOption[], main: number | null): AdminVariant[] {
  const order = inOrder(metals).map((m) => m.purityId);
  const rank = (v: AdminVariant) => (v.purityId === main ? -1 : order.indexOf(v.purityId as number));
  return [...variants.filter((v) => v.id), ...variants.filter((v) => !v.id).sort((a, b) => rank(a) - rank(b))];
}
