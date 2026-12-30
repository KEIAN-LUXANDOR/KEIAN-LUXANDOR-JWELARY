import { describe, expect, it } from 'vitest';
import { createTranslator } from '@/lib/i18n/translate';
import { REGION_GROUPS } from '@/lib/i18n/languages';
import { COUNTRIES } from '@/lib/countries';
import es from '@/config/i18n/es.json';
import fr from '@/config/i18n/fr.json';
import de from '@/config/i18n/de.json';
import ar from '@/config/i18n/ar.json';
import zh from '@/config/i18n/zh-CN.json';
import ja from '@/config/i18n/ja.json';
import pt from '@/config/i18n/pt-BR.json';
import it_ from '@/config/i18n/it.json';

describe('languages', () => {
  const t = createTranslator(es);
  it('translates fixed texts, and texts with numbers or metals inside', () => {
    expect(t('Add to Bag')).toBe('Añadir a la bolsa');
    expect(t(' 24 pieces ')).toBe(' 24 piezas ');
    expect(t('18K White Gold Lab-Grown Diamond Ring (2.38 ct. tw.)')).toBe('Anillo con diamantes de laboratorio, Oro blanco de 18K (2.38 ct en total)');
  });
  it('translates the metal inside a product description', () => {
    expect(t('Ring in 14K white gold, 6.19 g, with 105 lab-grown diamonds, 2.99 ct in total.')).toBe('Anillo en Oro blanco de 14K de 6.19 g, con 105 diamantes de laboratorio que suman 2.99 ct.');
  });
  it('leaves unknown texts and prices alone', () => {
    expect(t('Anne Lee')).toBe('Anne Lee');
    expect(t('$1,250')).toBe('$1,250');
  });
  it('every language has the same texts', () => {
    for (const d of [fr, de, ar, zh, ja, pt, it_]) expect(Object.keys(d)).toEqual(Object.keys(es));
  });
  it('every region is a country we ship to', () => {
    expect(REGION_GROUPS.flatMap((g) => g.codes).filter((c) => !COUNTRIES.some((x) => x.code === c))).toEqual([]);
  });
});
