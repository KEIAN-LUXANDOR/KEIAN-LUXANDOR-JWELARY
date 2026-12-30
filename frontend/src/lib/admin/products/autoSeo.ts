// Writes a product's Google title and description from what is entered in the product form.
//   Title:       "Halo Ring in 14K Rose Gold"  (the website adds "| Keian Luxandor")
//   Description: "Halo Ring: ring in 14K rose gold, with 10 diamonds, 0.72 ct in total. Lab-grown diamonds, insured shipping and 15-day returns."
import { autoDescription } from './autoDescription';
import type { AdminProductDraft, ReferenceOptions } from '@/lib/types/adminProduct';

type Details = Pick<AdminProductDraft, 'name' | 'categoryId' | 'variants'>;

export const TITLE_MAX = 42; // Google shows about 60 characters, and "| Keian Luxandor" takes 18
export const DESCRIPTION_MAX = 160;

export function autoSeoTitle({ name, variants }: Details, options: ReferenceOptions): string {
  const n = name.trim();
  const metals = [...new Set(variants.map((v) => v.purityId).filter(Boolean))].map((id) => options.metals.find((m) => m.purityId === id));
  const metal = metals.length === 1 ? metals[0] : undefined;
  if (!n || !metal || n.toLowerCase().includes(metal.metalTypeName.toLowerCase())) return n.slice(0, 100);
  const withMetal = `${n} in ${metal.purityName} ${metal.metalTypeName}`;
  return withMetal.length <= TITLE_MAX ? withMetal : n.slice(0, 100);
}

export function autoSeoDescription(d: Details, options: ReferenceOptions): string {
  const name = d.name.trim();
  const sentence = autoDescription(d, options, false);
  if (!name || !sentence) return '';
  const main = `${name}: ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`;
  const promises = d.variants.some((v) => (v.diamondPieces ?? 0) > 0) ? [' Lab-grown diamonds, insured shipping and 15-day returns.'] : [];
  const fits = [...promises, ' Insured shipping and 15-day returns.', ''].map((p) => main + p).find((t) => t.length <= DESCRIPTION_MAX);
  return fits ?? `${main.slice(0, DESCRIPTION_MAX - 1).replace(/\s+\S*$/, '')}…`;
}

/** True when both are empty or still the automatic texts, so they may keep updating themselves. */
export const isAutoSeo = (d: Details & Pick<AdminProductDraft, 'seo'>, options: ReferenceOptions): boolean => {
  const title = d.seo?.seoTitle?.trim();
  const description = d.seo?.metaDescription?.trim();
  return (!title || title === autoSeoTitle(d, options)) && (!description || description === autoSeoDescription(d, options));
};
