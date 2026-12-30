// Store settings (one record). Backend: GET /api/admin/settings, PUT /api/admin/settings
import { api, useBackend } from './client';
import { mockDb } from '@/lib/mock/admin/db';
import type { StoreSettings } from '@/lib/types/admin';
import { DEFAULT_USD_TO_INR, isValidRate, saveDemoRate } from '@/lib/pricing/exchangeRate';

// Demo data saved before the exchange rate existed has no rate yet.
const withDefaults = (s: StoreSettings): StoreSettings => (isValidRate(s.usdToInr) ? s : { ...s, usdToInr: DEFAULT_USD_TO_INR });

export async function getSettings(): Promise<StoreSettings> {
  if (useBackend) return withDefaults(await api.get<StoreSettings>('/admin/settings'));
  const [settings] = await mockDb.list('settings');
  return withDefaults(settings);
}

export async function saveSettings(settings: StoreSettings): Promise<StoreSettings> {
  if (useBackend) return api.put<StoreSettings>('/admin/settings', settings);
  // Demo mode: also leave the rate where the shop in this browser can read it.
  saveDemoRate({ usdToInr: settings.usdToInr, updatedAt: settings.usdToInrUpdatedAt });
  return mockDb.update('settings', settings.id, settings);
}

/** Demo mode only: throw away all changes and load the original demo data. */
export function resetDemoData(): void {
  mockDb.reset();
}
