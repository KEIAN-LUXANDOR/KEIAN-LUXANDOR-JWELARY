// Shipping charges, set in Admin → Settings → Shipping. Everything the shop says about shipping comes from here,
// so texts and amounts always agree. The backend works out the real charge when an order is placed (ShippingSettings.java).
import { DEFAULT_COUNTRY } from '@/lib/countries';
import { formatPrice } from '@/lib/formatPrice';

export interface ShippingRules {
  /** Orders of this amount or more ship free (US dollars). 0 = every order. */
  freeFromUsd: number;
  usUsd: number;
  internationalUsd: number;
}

/** Used only when the backend can't be reached; the backend has the same defaults. */
export const DEFAULT_SHIPPING: ShippingRules = { freeFromUsd: 500, usUsd: 25, internationalUsd: 60 };

const amount = (v: unknown) => (v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : null);

/** The backend's answer, or null when it isn't usable. */
export function readShippingRules(raw: unknown): ShippingRules | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const freeFromUsd = amount(r.freeFromUsd);
  const usUsd = amount(r.usUsd);
  const internationalUsd = amount(r.internationalUsd);
  return freeFromUsd === null || usUsd === null || internationalUsd === null ? null : { freeFromUsd, usUsd, internationalUsd };
}

const chargeBelowLimit = (rules: ShippingRules, country: string) => (country === DEFAULT_COUNTRY ? rules.usUsd : rules.internationalUsd);

export const shippingFor = (rules: ShippingRules, country: string, subtotal: number): number =>
  subtotal >= rules.freeFromUsd ? 0 : chargeBelowLimit(rules, country);

/** How much more to spend for free shipping; 0 when it is already free. */
export const missingForFree = (rules: ShippingRules, country: string, subtotal: number): number =>
  shippingFor(rules, country, subtotal) === 0 ? 0 : rules.freeFromUsd - subtotal;

const alwaysFree = (r: ShippingRules) => r.freeFromUsd === 0 || (r.usUsd === 0 && r.internationalUsd === 0);
const price = (n: number) => (n === 0 ? 'free' : formatPrice(n));

/** Bar above the header, bag page. */
export function shippingHeadline(r: ShippingRules): string {
  if (alwaysFree(r)) return 'Free insured shipping on every order';
  if (r.usUsd === 0) return 'Free insured shipping within the United States';
  return `Free insured shipping on orders of ${formatPrice(r.freeFromUsd)} or more`;
}

/** A few words for small places, under a title such as "Insured Shipping". */
export function shippingShort(r: ShippingRules): string {
  if (alwaysFree(r)) return 'Free on every order.';
  if (r.usUsd === 0) return 'Free within the United States.';
  return `Free on orders of ${formatPrice(r.freeFromUsd)} or more.`;
}

/** The full rule, for product pages, FAQ and terms. */
export function shippingDetail(r: ShippingRules): string {
  if (alwaysFree(r)) return 'Every order ships insured, at no extra cost.';
  return `Every order ships insured. Shipping is free on orders of ${formatPrice(r.freeFromUsd)} or more; below that it is ${price(r.usUsd)} within the United States and ${price(r.internationalUsd)} to other countries.`;
}
