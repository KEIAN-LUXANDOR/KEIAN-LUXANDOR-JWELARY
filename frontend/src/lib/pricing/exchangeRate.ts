// ─────────────────────────────────────────────────────────────
// USD ↔ INR exchange rate, shared by the shop and the admin panel.
//
// Product prices in the backend are in Indian rupees; the shop shows US dollars.
// Staff set today's rate in Admin → Pricing → "Exchange rate". The shop reads it from:
//   1. the backend: GET /api/settings/public → { "usdToInr": 96.2, "usdToInrUpdatedAt": "…" }
//   2. demo mode only: the rate saved by the admin panel in this browser
//   3. otherwise the default in config/site.ts (SITE.exchangeRates.INR)
// ─────────────────────────────────────────────────────────────
import { SITE } from '@/config/site';
import { loadJSON, saveJSON } from '@/lib/storage';

export interface ExchangeRate {
  /** How many rupees make one US dollar, e.g. 96.2 */
  usdToInr: number;
  updatedAt?: string;
}

export const DEFAULT_USD_TO_INR = SITE.exchangeRates.INR;

export const isValidRate = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0;

// Demo mode: the admin panel keeps its data in this browser, so it leaves the rate here for the shop to find.
const DEMO_KEY = 'kl.exchange-rate';

export const loadDemoRate = (): ExchangeRate | null => {
  const saved = loadJSON<ExchangeRate | null>(DEMO_KEY, null);
  return saved && isValidRate(saved.usdToInr) ? saved : null;
};

export const saveDemoRate = (rate: ExchangeRate): void => saveJSON(DEMO_KEY, rate);
