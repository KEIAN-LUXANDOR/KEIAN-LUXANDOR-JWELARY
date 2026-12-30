/**
 * The automatic sentence of older products, in the short catalogue style used now:
 *   "A ring crafted in 14K white gold totaling 2.20 g, set with 14 lab-grown diamonds totaling 2.30 ct."
 *   → "Ring in 14K white gold, 2.20 g, with 14 lab-grown diamonds, 2.30 ct in total."
 * Any other text (written by staff) stays as it is. New products get the short style from the admin form
 * (lib/admin/products/autoDescription.ts), so the database does not have to change.
 */
const OLD = /^A (pair of )?(ring|earrings|necklace|bracelet|pendant|piece) crafted in (.+?)(?: total+ing ([\d.]+) g)?(?:, set with (?:a single (?:([\d.]+) ct )?(lab-grown )?diamond|(\d+) (lab-grown )?diamonds(?: total+ing ([\d.]+) ct)?))?\.$/;

export const plainDescription = (text: string): string => {
  const m = text.trim().match(OLD);
  if (!m) return text;
  const [, pair, piece, metal, grams, oneCarat, , count, , carats] = m;
  const name = pair ? 'Pair of earrings' : piece.charAt(0).toUpperCase() + piece.slice(1);
  const one = text.includes(' set with a single ');
  const lab = text.includes('lab-grown ') ? 'lab-grown ' : '';
  const stones = one ? `, with one ${oneCarat ? `${oneCarat} ct ` : ''}${lab}diamond` : count ? `, with ${count} ${lab}diamonds${carats ? `, ${carats} ct in total` : ''}` : '';
  return `${name} in ${metal}${grams ? `, ${grams} g` : ''}${stones}.`;
};
