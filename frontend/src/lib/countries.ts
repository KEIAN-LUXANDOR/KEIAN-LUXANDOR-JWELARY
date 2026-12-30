// Countries customers can choose, with states and postal-code formats (config/countries.json).
// The backend checks with the same file (backend/src/main/resources/countries.json): change both together.
// Not in the list: countries US stores generally can't ship luxury goods to (Cuba, Iran, North Korea, Syria, Russia, Belarus).
import data from '@/config/countries.json';

export interface Choice {
  /** What is saved, e.g. "NY". */
  value: string;
  name: string;
  alias?: string[];
}

export interface Country {
  code: string;
  name: string;
  alias?: string[];
  postal?: { label: string; pattern: string; example: string };
  stateLabel?: string;
  states?: Choice[];
}

export const COUNTRIES = data as Country[];
export const DEFAULT_COUNTRY = 'United States';
export const COUNTRY_CHOICES: Choice[] = COUNTRIES.map((c) => ({ value: c.name, name: c.name, alias: [c.code, ...(c.alias ?? [])] }));

/** For searching: lower case, without accents ("Curaçao" → "curacao"). */
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** The choice whose saved value, name or other name is exactly this text. */
export function exactChoice(choices: Choice[], text: string): Choice | undefined {
  const t = plain(text);
  if (!t) return undefined;
  return choices.find((c) => plain(c.name) === t || plain(c.value) === t) ?? choices.find((c) => c.alias?.some((a) => plain(a) === t));
}

/** Choices matching what was typed; names that start with it come first. */
export function searchChoices(choices: Choice[], text: string): Choice[] {
  const t = plain(text);
  if (!t) return choices;
  const rank = (c: Choice) => {
    const name = plain(c.name);
    if (plain(c.value) === t || c.alias?.some((a) => plain(a) === t)) return 0;
    if (name.startsWith(t)) return 1;
    if (name.includes(` ${t}`)) return 2;
    if (name.includes(t) || c.alias?.some((a) => plain(a).startsWith(t))) return 3;
    return 9;
  };
  return choices
    .map((c) => ({ c, r: rank(c) }))
    .filter((x) => x.r < 9)
    .sort((a, b) => a.r - b.r)
    .map((x) => x.c);
}

export const findCountry = (name: string): Country | undefined => {
  const hit = exactChoice(COUNTRY_CHOICES, name);
  return hit && COUNTRIES.find((c) => c.name === hit.value);
};
