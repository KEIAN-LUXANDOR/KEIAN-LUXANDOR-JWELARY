'use client';

import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import usePersistentState from '@/lib/hooks/usePersistentState';
import { COUNTRIES, DEFAULT_COUNTRY } from '@/lib/countries';
import { DEFAULT_REGION, isLanguage, isRegion, isRightToLeft, LANGUAGE_KEY, REGION_KEY, type Language } from '@/lib/i18n/languages';
import { createTranslator, type Dictionary } from '@/lib/i18n/translate';
import { translatePage } from '@/lib/i18n/translatePage';

interface RegionValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Country code, e.g. "US". */
  region: string;
  setRegion: (code: string) => void;
  /** The region's country as used in addresses and shipping, e.g. "United States". */
  country: string;
  ready: boolean;
}

const RegionContext = createContext<RegionValue | null>(null);

// One file per language, loaded only when it is chosen.
const DICTIONARIES: Record<Exclude<Language, 'en'>, () => Promise<{ default: Dictionary }>> = {
  es: () => import('@/config/i18n/es.json'),
  fr: () => import('@/config/i18n/fr.json'),
  de: () => import('@/config/i18n/de.json'),
  ar: () => import('@/config/i18n/ar.json'),
  'zh-CN': () => import('@/config/i18n/zh-CN.json'),
  ja: () => import('@/config/i18n/ja.json'),
  'pt-BR': () => import('@/config/i18n/pt-BR.json'),
  it: () => import('@/config/i18n/it.json'),
};

/** Language and shopping region, remembered in this browser. The region decides the shipping charge and the first country in forms. */
export function RegionProvider({ children }: { children: ReactNode }) {
  const [savedLanguage, saveLanguage, ready] = usePersistentState<string>(LANGUAGE_KEY, 'en');
  const [savedRegion, saveRegion] = usePersistentState<string>(REGION_KEY, DEFAULT_REGION);
  const language: Language = isLanguage(savedLanguage) ? savedLanguage : 'en';
  const region = isRegion(savedRegion) ? savedRegion : DEFAULT_REGION;

  useEffect(() => {
    if (!ready || language === 'en') return undefined;
    let stop: (() => void) | undefined;
    let left = false;
    DICTIONARIES[language]()
      .then((d) => {
        if (left) return;
        document.documentElement.lang = language;
        document.documentElement.dir = isRightToLeft(language) ? 'rtl' : 'ltr';
        stop = translatePage(createTranslator(d.default));
      })
      .catch(() => {}) // can't be loaded: the page stays English
      .finally(() => document.documentElement.classList.remove('is-translating'));
    return () => {
      left = true;
      stop?.();
    };
  }, [language, ready]);

  const value = useMemo<RegionValue>(
    () => ({
      language,
      setLanguage: (next) => {
        saveLanguage(next);
        // A fresh page: every text starts from the English original.
        window.setTimeout(() => window.location.reload(), 50);
      },
      region,
      setRegion: saveRegion,
      country: COUNTRIES.find((c) => c.code === region)?.name ?? DEFAULT_COUNTRY,
      ready,
    }),
    [language, region, ready, saveLanguage, saveRegion],
  );
  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

export const useRegion = (): RegionValue => {
  const value = useContext(RegionContext);
  if (!value) throw new Error('useRegion must be used inside <RegionProvider>');
  return value;
};
