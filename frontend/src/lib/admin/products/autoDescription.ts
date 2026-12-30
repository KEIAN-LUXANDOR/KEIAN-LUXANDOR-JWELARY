// Writes a product's description from what is entered in the product form, in a short catalogue style:
//   "Pair of earrings in 14K white gold, 3.20 g, with 10 diamonds, 0.72 ct in total."
// The first 53 products have an older sentence in the database; the website shows it in this style too (lib/catalog/plainDescription.ts).
import { plainDescription } from '@/lib/catalog/plainDescription';
import type { AdminProductDraft, AdminVariant, ReferenceOptions } from '@/lib/types/adminProduct';

const PIECE: Record<string, string> = {
  rings: 'Ring',
  earrings: 'Pair of earrings',
  necklaces: 'Necklace',
  bracelets: 'Bracelet',
  pendants: 'Pendant',
};

type Details = Pick<AdminProductDraft, 'categoryId' | 'variants'>;

/** "14K white gold", "14K two-tone yellow and white gold", "925 sterling silver"; '' until a metal is chosen. */
function metalText(v: AdminVariant, options: ReferenceOptions): string {
  const metal = options.metals.find((m) => m.purityId === v.purityId);
  if (!metal) return '';
  if (v.metalColour === 'Yellow-White') return `${metal.purityName} two-tone yellow and white gold`;
  const name = metal.metalTypeName.toLowerCase();
  return `${metal.purityName} ${name === 'silver' ? 'sterling silver' : name}`;
}

function diamondText(v: AdminVariant): string {
  const pieces = v.diamondPieces ?? 0;
  const carat = v.diamondWeight ?? 0;
  if (pieces <= 0) return '';
  if (pieces === 1) return carat > 0 ? `, with one ${carat.toFixed(2)} ct diamond` : ', with one diamond';
  return `, with ${pieces} diamonds${carat > 0 ? `, ${carat.toFixed(2)} ct in total` : ''}`;
}

/** The sentence for these details, or '' until a category and a metal are chosen. */
export function autoDescription({ categoryId, variants }: Details, options: ReferenceOptions, withMetalWeight = true): string {
  const category = options.categories.find((c) => c.id === categoryId);
  const made = variants.filter((v) => metalText(v, options));
  if (!category || !made.length) return '';
  const piece = PIECE[category.slug] ?? 'Piece';
  // Several metals: the sentence is about the first one. The product page puts the chosen metal and its weight in (catalog/product.ts → descriptionFor).
  const metal = metalText(made[0], options);
  const diamonds = diamondText(made[0]);
  const grams = made[0].metalWeight ?? 0;
  return `${piece} in ${metal}${withMetalWeight && grams > 0 ? `, ${grams.toFixed(2)} g` : ''}${diamonds}.`;
}

/** True when a text is empty or is the automatic sentence (also the older ones), so it may keep updating itself. */
export const isAutoDescription = (text: string | null, details: Details, options: ReferenceOptions): boolean =>
  !text?.trim() || [autoDescription(details, options), autoDescription(details, options, false)].includes(plainDescription(text)); // older sentences count too
