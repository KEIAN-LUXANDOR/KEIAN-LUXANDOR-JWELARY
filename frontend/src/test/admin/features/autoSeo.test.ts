import { describe, expect, it } from 'vitest';
import { autoSeoDescription, autoSeoTitle, isAutoSeo } from '@/lib/admin/products/autoSeo';
import { newVariant } from '@/components/admin/products/ProductEditor';
import type { AdminVariant, ReferenceOptions } from '@/lib/types/adminProduct';

const options: ReferenceOptions = {
  categories: [{ id: 1, name: 'Rings', slug: 'rings' }],
  metals: [
    { metalTypeId: 3, metalTypeName: 'Rose Gold', purityId: 3, purityName: '14K' },
    { metalTypeId: 1, metalTypeName: 'Yellow Gold', purityId: 4, purityName: '18K' },
  ],
};
const v = (x: Partial<AdminVariant> = {}): AdminVariant => ({ ...newVariant(), purityId: 3, metalWeight: 3.2, diamondPieces: 10, diamondWeight: 0.72, ...x });
const d = (name: string, ...variants: AdminVariant[]) => ({ name, categoryId: 1, variants });

describe('automatic SEO', () => {
  it('adds the metal to the title only when it is missing and fits', () => {
    expect(autoSeoTitle(d('Halo Ring', v()), options)).toBe('Halo Ring in 14K Rose Gold');
    expect(autoSeoTitle(d('14K Rose Gold Halo Ring', v()), options)).toBe('14K Rose Gold Halo Ring');
    expect(autoSeoTitle(d('Halo Ring', v(), v({ purityId: 4 })), options)).toBe('Halo Ring');
    expect(autoSeoTitle(d('A Very Long Name For One Beautiful Ring', v()), options)).toBe('A Very Long Name For One Beautiful Ring');
  });
  it('writes a description that Google can show in full', () => {
    expect(autoSeoDescription(d('Halo Ring', v()), options)).toBe(
      'Halo Ring: ring in 14K rose gold, with 10 diamonds, 0.72 ct in total. Lab-grown diamonds, insured shipping and 15-day returns.',
    );
    expect(autoSeoDescription(d('Plain Band', v({ diamondPieces: 0 })), options)).not.toContain('diamond');
    expect(autoSeoDescription(d('N'.repeat(150), v()), options).length).toBeLessThanOrEqual(160);
    expect(autoSeoDescription(d('', v()), options)).toBe('');
  });
  it('never replaces hand-written texts', () => {
    const seo = { urlSlug: 'x', seoTitle: 'My own title', metaDescription: '', metaKeywords: '', canonicalUrl: '' };
    expect(isAutoSeo({ ...d('Halo Ring', v()), seo }, options)).toBe(false);
    expect(isAutoSeo({ ...d('Halo Ring', v()), seo: null }, options)).toBe(true);
  });
});
