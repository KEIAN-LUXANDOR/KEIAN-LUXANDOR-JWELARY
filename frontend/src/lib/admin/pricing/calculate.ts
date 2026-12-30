// The same price formula as the backend (settings/JewelleryPriceCalculator.java), so the admin can
// see what a price would be before saving. The backend always does the real calculation on save.
//
//   metal cost   = gold 24K rate × (karat ÷ 24) × metal weight   |  925 silver rate × metal weight
//   diamond cost = diamond rate per carat × diamond weight
//   making       = making charge per gram (gold or silver) × metal weight
//   price        = metal + diamond + making, rounded to 2 decimals
import type { JewelleryRates, PriceBreakdown } from '@/lib/types/adminPricing';

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** "14K" → 14, "18k Gold" → 18. Null when the purity has no karat. */
export const karatOf = (purity: string): number | null => {
  const m = /(\d{1,2})\s*k/i.exec(purity);
  return m ? Number(m[1]) : null;
};

export const isGold = (metal: string) => metal.toLowerCase().includes('gold');
export const isSilver = (metal: string) => metal.trim().toLowerCase() === 'silver';

/**
 * Works out a price, or returns a plain-English reason why it can't (missing rate, no metal weight …).
 */
export function calculatePrice(
  rates: JewelleryRates,
  input: { metal: string; purity: string; metalWeight: number | null; diamondWeight: number | null },
): { ok: true; price: PriceBreakdown } | { ok: false; reason: string } {
  const weight = input.metalWeight ?? 0;
  if (weight <= 0) return { ok: false, reason: 'Needs a metal weight' };
  const diamonds = Math.max(0, input.diamondWeight ?? 0);

  let metalRate: number | null;
  let making: number | null;
  if (isGold(input.metal)) {
    const karat = karatOf(input.purity);
    if (!karat) return { ok: false, reason: `Unknown gold purity "${input.purity}"` };
    metalRate = rates.gold24kRatePerGram == null ? null : rates.gold24kRatePerGram * (karat / 24);
    making = rates.goldMakingChargePerGram;
    if (rates.gold24kRatePerGram == null) return { ok: false, reason: 'Set the 24K gold rate first' };
  } else if (isSilver(input.metal)) {
    if (input.purity.trim() !== '925') return { ok: false, reason: 'Silver is priced for 925 only' };
    metalRate = rates.silver925RatePerGram;
    making = rates.silverMakingChargePerGram;
    if (metalRate == null) return { ok: false, reason: 'Set the 925 silver rate first' };
  } else {
    return { ok: false, reason: `No rate for ${input.metal}` };
  }
  if (making == null) return { ok: false, reason: 'Set the making charge first' };
  if (rates.diamondRatePerCarat == null) return { ok: false, reason: 'Set the diamond rate first' };

  const metalCost = round2(metalRate! * weight);
  const diamondCost = round2(rates.diamondRatePerCarat * diamonds);
  const makingCharge = round2(making * weight);
  return { ok: true, price: { metalCost, diamondCost, makingCharge, total: round2(metalCost + diamondCost + makingCharge) } };
}

/** ₹1,23,456 (Indian grouping). */
export const formatInr = (value: number, decimals = 0): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
