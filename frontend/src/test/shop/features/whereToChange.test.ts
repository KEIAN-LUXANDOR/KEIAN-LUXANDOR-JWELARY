import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The guide WHERE-TO-CHANGE.md and README.md must name only files that exist, and styles must stay in one place.
const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');
const styles = (dir: string): string[] =>
  readdirSync(join(process.cwd(), dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? styles(`${dir}/${e.name}`) : e.name.endsWith('.css') ? [`${dir}/${e.name}`] : []));

describe('where to change what', () => {
  it.each(['WHERE-TO-CHANGE.md', 'README.md'])('%s names only files that exist', (guide) => {
    const files = [...read(guide).matchAll(/`(src\/[^`\s…]+?\.(?:tsx?|css|json))`/g)].map((m) => m[1]);
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((f) => !existsSync(join(process.cwd(), f)))).toEqual([]);
  });

  // Only on a computer that has the backend folder next to this one.
  it.runIf(existsSync(join(process.cwd(), '../backend/src/main')))('the Java files in the guide exist', () => {
    const java = readdirSync(join(process.cwd(), '../backend/src/main/java'), { recursive: true }).map((f) => String(f).split(/[\\/]/).pop());
    const named = [...read('WHERE-TO-CHANGE.md').matchAll(/`(\w+\.java)`/g)].map((m) => m[1]);
    expect(named.length).toBeGreaterThan(20);
    expect(named.filter((f) => !java.includes(f))).toEqual([]);
  });

  it('the words to search for are in the named style file', () => {
    const rows = [...read('WHERE-TO-CHANGE.md').matchAll(/^\|[^|]+\| `(src\/[^`]+\.css)` \| (.+?) \|$/gm)].filter((m) => !m[2].includes('.tsx') && m[2] !== '–');
    const missing = rows.flatMap(([, file, words]) => [...words.matchAll(/`([^`]+)`/g)].map((w) => w[1]).filter((w) => !read(file).includes(w)).map((w) => `${file}: ${w}`));
    expect(rows.length).toBeGreaterThan(8);
    expect(missing).toEqual([]);
  });

  it('every style file of the shop says in its first line what it is for', () => {
    const files = styles('src/components').filter((f) => !f.includes('/admin/'));
    expect(files.filter((f) => !read(f).replace(/^\uFEFF/, '').startsWith('/* STYLE OF: '))).toEqual([]);
  });
});
