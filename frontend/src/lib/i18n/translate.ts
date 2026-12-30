// Turns an English text into the chosen language with a dictionary (config/i18n/<code>.json).
// A key can have places for words that change: "Showing {0} of {1}". What stands there is translated too when it is known.
// A text that is not in the dictionary stays English.
export type Dictionary = Record<string, string>;
export type Translate = (text: string) => string;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function createTranslator(dictionary: Dictionary): Translate {
  const patterns = Object.entries(dictionary)
    .filter(([en]) => /\{\d\}/.test(en))
    .sort((a, b) => b[0].replace(/\{\d\}/g, '').length - a[0].replace(/\{\d\}/g, '').length) // the most exact one first
    .map(([en, to]) => {
      const order = [...en.matchAll(/\{(\d)\}/g)].map((m) => m[1]);
      return { test: new RegExp(`^${en.split(/\{\d\}/).map(escape).join('(.+?)')}$`), order, to };
    });

  const find = (text: string, depth: number): string | null => {
    if (Object.hasOwn(dictionary, text)) return dictionary[text];
    if (depth > 3) return null;
    for (const p of patterns) {
      const m = text.match(p.test);
      if (m) return p.to.replace(/\{(\d)\}/g, (_, n: string) => {
        const part = m[p.order.indexOf(n) + 1] ?? '';
        // "14K white gold" inside a sentence is in the dictionary as "{0} White Gold"
        return find(part, depth + 1) ?? find(part.replace(/\b[a-z]/g, (c) => c.toUpperCase()), depth + 1) ?? part;
      });
    }
    return null;
  };

  return (text) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!/\p{L}/u.test(clean)) return text;
    const found = find(clean, 0);
    if (found === null) return text;
    return (text.match(/^\s*/)?.[0] ?? '') + found + (text.match(/\s*$/)?.[0] ?? '');
  };
}
