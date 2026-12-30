// Specification lists shown on Admin → Specifications (read-only).
// Metal + purity come from the database (GET /api/admin/reference); colours and sizes from your products;
// diamond lists are the product form's suggestions (lib/admin/products/choices.ts).
import { adminProducts } from './products';
import { DIAMOND_CLARITIES, DIAMOND_COLOURS, DIAMOND_SHAPES } from '@/lib/admin/products/choices';
import type { SpecificationGroup } from '@/lib/types/admin';

const uniq = (xs: (string | null | undefined)[]) => [...new Set(xs.map((x) => (x ?? '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

export async function listSpecifications(): Promise<SpecificationGroup[]> {
  const [products, reference] = await Promise.all([adminProducts.list(), adminProducts.reference()]);
  const variants = products.flatMap((p) => p.variants);
  return [
    { id: 'metal', key: 'metal', name: 'Metal and purity', description: 'From the database (metal_types and purities tables). Hidden ones are left out of the product form.', values: uniq(reference.metals.map((m) => `${m.purityName} ${m.metalTypeName}${m.active === false ? ' (hidden)' : ''}`)) },
    { id: 'finish', key: 'finish', name: 'Metal colours', description: 'Colours typed on your products’ variants.', values: uniq(variants.map((v) => v.metalColour)) },
    { id: 'ringSize', key: 'ringSize', name: 'Sizes', description: 'Sizes typed on your products’ variants.', values: uniq(variants.map((v) => v.size)) },
    { id: 'diamondShape', key: 'diamondShape', name: 'Diamond shape', description: 'Suggested in the product form. You can still type another shape there.', values: DIAMOND_SHAPES },
    { id: 'diamondColor', key: 'diamondColor', name: 'Diamond colour', description: 'Suggested in the product form.', values: DIAMOND_COLOURS },
    { id: 'diamondClarity', key: 'diamondClarity', name: 'Diamond clarity', description: 'Suggested in the product form.', values: DIAMOND_CLARITIES },
  ];
}
