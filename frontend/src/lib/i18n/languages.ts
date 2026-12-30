// Languages and shopping regions in the header button (components/layout/RegionPicker.tsx). Same lists as keianluxandor.in.
// Texts: config/i18n/<code>.json. Prices are always in US dollars.
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'ar', name: 'العربية' },
  { code: 'zh-CN', name: '简体中文' },
  { code: 'ja', name: '日本語' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'it', name: 'Italiano' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];
export const LANGUAGE_KEY = 'kl.language';
export const REGION_KEY = 'kl.region';

export const isLanguage = (v: unknown): v is Language => LANGUAGES.some((l) => l.code === v);
export const isRightToLeft = (l: Language): boolean => l === 'ar';

/** Country codes, by group. */
export const REGION_GROUPS: { label: string; codes: string[] }[] = [
  { label: 'North America', codes: ['US', 'CA'] },
  { label: 'United Kingdom', codes: ['GB'] },
  { label: 'Middle East', codes: ['AE'] },
  {
    label: 'Europe · EU / EEA / Switzerland',
    codes: ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'CH'],
  },
  { label: 'Australia', codes: ['AU'] },
  { label: 'India', codes: ['IN'] },
];
export const DEFAULT_REGION = 'US';
export const isRegion = (v: unknown): v is string => REGION_GROUPS.some((g) => g.codes.includes(v as string));
