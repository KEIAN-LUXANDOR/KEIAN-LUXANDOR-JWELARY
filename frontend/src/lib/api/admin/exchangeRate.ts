// ─────────────────────────────────────────────────────────────
// Today's USD → INR exchange rate (Admin → Pricing → "Exchange rate").
// Backend: GET /api/admin/settings/exchange-rate, PUT /api/admin/settings/exchange-rate { usdToInr }
//
// This uses the backend whenever it has these endpoints, even while the rest of the admin
// panel is still in demo mode, so the rate reaches every shopper. If the backend doesn't
// have them yet (404) or can't be reached, it falls back to the demo settings in this browser.
// ─────────────────────────────────────────────────────────────
import { api } from './client';
import { getSettings, saveSettings } from './settings';
import { DEFAULT_USD_TO_INR, isValidRate } from '@/lib/pricing/exchangeRate';

export interface AdminExchangeRate {
  usdToInr: number;
  updatedAt: string | null;
  /** 'server' = saved in the backend for every shopper; 'demo' = this browser only. */
  savedOn: 'server' | 'demo';
}

interface BackendRate {
  usdToInr: number;
  usdToInrUpdatedAt: string | null;
}

const PATH = '/admin/settings/exchange-rate';

const statusOf = (error: unknown): number | undefined =>
  typeof error === 'object' && error !== null && 'status' in error ? Number((error as { status: unknown }).status) : undefined;

// 404 = backend without these endpoints yet; no status = backend not reachable. Anything else is a real error.
const backendMissing = (error: unknown) => {
  const status = statusOf(error);
  return status === undefined || status === 404;
};

const fromBackend = (r: BackendRate): AdminExchangeRate => ({
  usdToInr: isValidRate(Number(r.usdToInr)) ? Number(r.usdToInr) : DEFAULT_USD_TO_INR,
  updatedAt: r.usdToInrUpdatedAt ?? null,
  savedOn: 'server',
});

export async function getExchangeRate(): Promise<AdminExchangeRate> {
  try {
    return fromBackend(await api.get<BackendRate>(PATH));
  } catch (error) {
    if (!backendMissing(error)) throw error;
    const s = await getSettings();
    return { usdToInr: s.usdToInr, updatedAt: s.usdToInrUpdatedAt ?? null, savedOn: 'demo' };
  }
}

export async function saveExchangeRate(usdToInr: number): Promise<AdminExchangeRate> {
  try {
    return fromBackend(await api.put<BackendRate>(PATH, { usdToInr }));
  } catch (error) {
    if (!backendMissing(error)) throw error;
    const s = await getSettings();
    const saved = await saveSettings({ ...s, usdToInr, usdToInrUpdatedAt: new Date().toISOString() });
    return { usdToInr: saved.usdToInr, updatedAt: saved.usdToInrUpdatedAt ?? null, savedOn: 'demo' };
  }
}

/** The backend's error message, e.g. "The rate must be at least 1". */
export const errorMessage = (error: unknown): string => {
  const text = error instanceof Error ? error.message : String(error);
  try {
    const body = JSON.parse(text) as { detail?: string; message?: string };
    return body.detail || body.message || text;
  } catch {
    return text;
  }
};
