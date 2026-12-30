// ─────────────────────────────────────────────────────────────
// Today's USD → INR rate for the shop (set by staff in Admin → Pricing).
//   GET /api/settings/public → { "usdToInr": 96.2 }
// Loaded once per visit. See lib/pricing/exchangeRate.ts for the fallbacks.
// ─────────────────────────────────────────────────────────────
import { apiGet } from './client';
import { DEFAULT_USD_TO_INR, isValidRate, loadDemoRate, type ExchangeRate } from '@/lib/pricing/exchangeRate';

let cached: Promise<number> | undefined;

async function load(): Promise<number> {
  try {
    const settings = await apiGet<Partial<ExchangeRate>>('/settings/public');
    const rate = Number(settings?.usdToInr);
    if (isValidRate(rate)) return rate;
  } catch {
    /* backend without the endpoint yet, or not reachable: fall back below */
  }
  return loadDemoRate()?.usdToInr ?? DEFAULT_USD_TO_INR;
}

/** Rupees per US dollar, e.g. 96.2. */
export const getUsdToInr = (): Promise<number> => (cached ??= load());
