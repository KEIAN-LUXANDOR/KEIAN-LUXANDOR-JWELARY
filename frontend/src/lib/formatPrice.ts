import { SITE } from '@/config/site';

const formatter = new Intl.NumberFormat(SITE.locale, {
  style: 'currency',
  currency: SITE.currency,
  maximumFractionDigits: 0,
});

/** 1999 → "$1,999" */
export const formatPrice = (value: number): string => formatter.format(value);

/**
 * Converts a backend amount into the site currency (USD), rounded to whole dollars.
 * 96000 INR → 1000 (with rates { INR: 96 }). Amounts already in USD, or with no currency, are unchanged.
 * `rates` = units of each currency per 1 US dollar; defaults to the fallback rates in config/site.ts.
 */
export const toSiteCurrency = (value: number, currency?: string | null, rates: Record<string, number> = SITE.exchangeRates): number => {
  if (!currency || currency.toUpperCase() === SITE.currency) return value;
  const rate = rates[currency.toUpperCase()];
  return rate ? Math.round(value / rate) : value;
};
