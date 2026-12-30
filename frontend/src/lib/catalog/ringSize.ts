// US ring sizes: how they are written and how wide the ring is inside.

const PARTS: Record<string, string> = { '.25': '¼', '.5': '½', '.75': '¾' };

/** "6.5" → "6½"; anything that is not a number stays as it is. */
export const sizeText = (size: string): string => size.replace(/^(\d+)(\.\d+)$/, (all, whole: string, part: string) => (PARTS[part] ? whole + PARTS[part] : all));

/** "Size 6½" inside a sentence: hidden marks keep 6 before ½ in Arabic too. */
export const sizeInText = (size: string): string => sizeText(size).replace(/[¼½¾]/, '\u200e$&\u200e');

/** Inside width of a US size in millimeters (11.63 mm + 0.8128 mm per size); null for a size that is not a number. */
export const insideWidth = (size: string | number): number | null => {
  const n = Number(size);
  return size !== '' && Number.isFinite(n) ? 11.63 + 0.8128 * n : null;
};
