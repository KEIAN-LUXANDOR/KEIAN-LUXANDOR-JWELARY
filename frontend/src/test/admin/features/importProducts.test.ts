import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { IMPORT_COLUMNS, TEMPLATE_ROWS, linkedMedia, photosFor, readProductFile, type ImportSetup } from '@/lib/admin/products/importProducts';
import { pieceBox, placeOn } from '@/lib/admin/products/centerPiece';
import { mainPhotoIndex, storedName, styleNumberIn } from '@/lib/admin/products/mediaFiles';
import { decodeCsv, parseCsv } from '@/lib/admin/utils/readCsv';
import { isXlsx, xlsxToCsv } from '@/lib/admin/utils/readXlsx';
import { newVariant } from '@/components/admin/products/ProductEditor';
import type { JewelleryRates } from '@/lib/types/adminPricing';

const metals = [
  ...['Yellow Gold', 'Rose Gold', 'White Gold'].flatMap((metalTypeName, t) => ['9K', '14K', '18K'].map((purityName, p) => ({ metalTypeId: t + 1, metalTypeName, purityId: t * 10 + p + 1, purityName }))),
  { metalTypeId: 4, metalTypeName: 'Silver', purityId: 99, purityName: '925' },
];
const rates = { gold24kRatePerGram: 12000, silver925RatePerGram: null, diamondRatePerCarat: 20000, goldMakingChargePerGram: 1000, silverMakingChargePerGram: null } as unknown as JewelleryRates;
const setup: ImportSetup = { options: { categories: [{ id: 1, name: 'Rings', slug: 'rings' }, { id: 2, name: 'Earrings', slug: 'earrings' }], metals }, rates, blank: newVariant(), usedSkus: ['KL-OLD'], usedSlugs: ['halo-ring'] };
const read = (row: Record<string, string>, s = setup) => readProductFile(`${Object.keys(row).join(',')}\n${Object.values(row).map((v) => `"${v}"`).join(',')}`, s).rows[0];
const ok = { 'Style number': 'KL-1', Name: 'Oval Ring', Category: 'Rings', '14K weight (g)': '3.5' };

describe('CSV files', () => {
  it('reads quotes, new lines in a cell, semicolons, tabs and the Excel mark at the start', () => {
    expect(parseCsv('\ufeffa,b\r\n"x, ""y""\nz",2\r\n,\r\n3,4')).toEqual([{ line: 1, cells: ['a', 'b'] }, { line: 2, cells: ['x, "y"\nz', '2'] }, { line: 4, cells: ['3', '4'] }]);
    expect(parseCsv('a;b\n1,5;2')[1].cells).toEqual(['1,5', '2']);
    expect(parseCsv('a\tb\n1\t2')[1].cells).toEqual(['1', '2']);
    expect(decodeCsv(new Uint8Array([0x63, 0xe9]).buffer)).toBe('cé');
  });
});

describe('product import', () => {
  it('one row with one weight makes every gold metal, 14K yellow first, as a hidden draft', () => {
    const r = read({ ...ok, 'Diamond pieces': '1', 'Total diamond weight (ct)': '1.2' });
    expect(r.problems).toEqual([]);
    expect(r.draft?.variants).toHaveLength(9);
    expect(r.draft?.variants[0]).toMatchObject({ purityName: '14K', metalColour: 'Yellow', metalWeight: 3.5, priceCalculationMode: 'CALCULATED', diamondWeight: 1.2 });
    expect(r.draft).toMatchObject({ status: 'draft', categoryId: 1, seo: { urlSlug: 'oval-ring' } });
    expect(r.draft?.description).toContain('Ring in 14K yellow gold');
    expect(r.notes).toEqual(['Estimated weight: 9K, 18K']);
  });
  it('takes chosen metals, main metal and own prices', () => {
    const r = read({ ...ok, Metals: '14K Rose Gold, White Gold', 'Main metal': 'White Gold', '14K price (₹)': '1,14,378' });
    expect(r.draft?.variants.map((v) => `${v.purityName} ${v.metalColour} ${v.priceCalculationMode}`)).toEqual(['14K White MANUAL', '14K Rose MANUAL', '9K White CALCULATED', '18K White CALCULATED']);
    expect(r.draft?.variants[0].sellingPrice).toBe(114378);
  });
  it('silver needs a rate or its own price', () => {
    expect(read({ ...ok, Metals: 'Silver' }).problems[0]).toMatch(/Silver 925 has no price/);
    expect(read({ ...ok, 'Silver price (₹)': '9000' }).draft?.variants).toHaveLength(10);
  });
  it('says what is wrong', () => {
    const bad = (x: Record<string, string>) => read({ ...ok, ...x }).problems.join(' | ');
    expect(bad({ Name: '' })).toBe('Name is empty');
    expect(bad({ Category: 'Watches' })).toMatch(/does not exist. Use Rings, Earrings/);
    expect(bad({ '14K weight (g)': '' })).toMatch(/No metal weight/);
    expect(bad({ '14K weight (g)': '3,5' })).toMatch(/must be a number/);
    expect(bad({ Metals: '22K Gold' })).toMatch(/22K Gold/);
    expect(bad({ 'Diamond pieces': '5' })).toBe('Total diamond weight is empty');
    expect(bad({ Status: 'live' })).toMatch(/Draft or Active/);
    expect(bad({ 'Style number': 'kl-old' })).toMatch(/already in your products/);
    expect(readProductFile('Name\nx', setup).problem).toMatch(/Missing: SKU, Category/);
  });
  it('the same style number twice is refused; the same name gets its own web address; the example row is skipped', () => {
    const f = readProductFile('sku,name,category,14k weight,Colour of box\nEXAMPLE-1,a,Rings,1\nA1,Halo Ring,ring,3\na1,B,Rings,3\nA2,C,Earrings,3 g', setup);
    expect(f.rows.map((r) => r.problems)).toEqual([[], ['The same SKU as row 3'], []]);
    expect(f.rows[0].draft?.seo?.urlSlug).toBe('halo-ring-a1');
    expect(f.unknownColumns).toEqual(['Colour of box']);
  });
  it('every template heading is understood, the example rows are correct and are never imported', () => {
    const pendants = { ...setup, options: { ...setup.options, categories: [...setup.options.categories, { id: 3, name: 'Pendants', slug: 'pendants' }] } };
    const csv = (rows: string[][]) => [IMPORT_COLUMNS.map((c) => c.heading), ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const f = readProductFile(csv(TEMPLATE_ROWS.map(([sku, ...rest]) => [sku.replace('EXAMPLE-', ''), ...rest])), pendants);
    expect(f.unknownColumns).toEqual([]);
    expect(f.rows.map((r) => r.problems)).toEqual([[], [], []]);
    expect(f.rows[0].photoNames).toHaveLength(7);
    expect(readProductFile(csv(TEMPLATE_ROWS), pendants).rows).toEqual([]);
  });
  it('the Excel template has the same columns and examples as the CSV template', async () => {
    const file = readFileSync(join(process.cwd(), 'public/templates/product-import-template.xlsx'));
    const bytes = new Uint8Array(file).buffer;
    expect(isXlsx(bytes)).toBe(true);
    const rows = parseCsv(await xlsxToCsv(bytes)).map((r) => Array.from({ length: IMPORT_COLUMNS.length }, (_, i) => r.cells[i] ?? ''));
    expect(rows).toEqual([IMPORT_COLUMNS.map((c) => c.heading), ...TEMPLATE_ROWS]);
  });
  it('photo links get their gold color; a wrong link is explained', () => {
    const links = 'https://x.net/KLJ001@Y-1.png, https://x.net/KLJ001%40R-3.mp4, side.png';
    const r = read({ ...ok, 'Photos and videos': links });
    expect(r.photoNames).toEqual(['side.png']);
    expect(linkedMedia(r, metals).map((m) => [m.metalTypeId, m.mediaType])).toEqual([[1, 'IMAGE'], [2, 'VIDEO']]);
    const bad = (x: Record<string, string>) => read({ ...ok, ...x }).problems.join(' | ');
    expect(bad({ Metals: 'White Gold', Photos: 'https://x.net/KLJ001@Y-1.png' })).toMatch(/not made in yellow gold/);
    expect(bad({ Photos: 'http://x.net/a.png' })).toMatch(/https/);
    expect(bad({ Photos: 'https://x.net/folder' })).toMatch(/must end with/);
  });
  it('reads the studio names: color, order, private files', () => {
    const files = ['DDLR-001@6.png', 'DDLR-001.3dm', 'Thumbs.db', 'DDLR-001-01@Y-#viwe5.mp4', 'DDLR-001-01@Y-#viwe3.png', 'DDLR-001@R-#viwe2.png', 'DDLR-001@Y-#viwe1.png', 'DDLR-001@W-#viwe1.png', 'DDLR-0012@W-#viwe1.png'].map((name) => ({ name }));
    const row = (Metals: string) => ({ sku: 'DDLR-001', photoNames: [], draft: read({ ...ok, Metals }).draft });
    expect(photosFor(row(''), files).files.map((f) => f.name)).toEqual(['DDLR-001@Y-#viwe1.png', 'DDLR-001-01@Y-#viwe3.png', 'DDLR-001-01@Y-#viwe5.mp4', 'DDLR-001@R-#viwe2.png', 'DDLR-001@W-#viwe1.png']);
    expect(photosFor(row('White Gold'), files).files.map((f) => f.name)).toEqual(['DDLR-001@W-#viwe1.png']);
    expect(styleNumberIn(files.map((f) => f.name).slice(0, 8))).toBe('DDLR-001');
    expect(storedName('DDLR-001', 'Rose')).toBe('DDLR-001-R');
  });
  it('puts every see-through picture in the same place and leaves photos with a background alone', () => {
    const side = 100;
    const data = new Uint8ClampedArray(side * side * 4);
    for (let y = 20; y < 50; y++) for (let x = 10; x < 90; x++) data[(y * side + x) * 4 + 3] = 255;
    const box = pieceBox(data, side, side)!;
    expect(box).toEqual({ left: 0.1, top: 0.2, right: 0.9, bottom: 0.5 });
    const p = placeOn(1000, side, side, box);
    expect([p.x + 0.1 * p.width, p.x + 0.9 * p.width].map(Math.round)).toEqual([150, 850]); // 70% wide, in the middle
    expect(Math.round(p.y + 0.35 * p.height)).toBe(510);
    expect(pieceBox(new Uint8ClampedArray(side * side * 4).fill(255), side, side)).toBeNull();
  });
  it('main photo: the front view of the first color', () => {
    const m = (metalTypeId: number | null, mediaType = 'IMAGE') => ({ metalTypeId, mediaType });
    expect(mainPhotoIndex([m(1), m(1), m(1), m(1), m(1, 'VIDEO'), m(2), m(2)])).toBe(3);
    expect(mainPhotoIndex([m(null, 'VIDEO'), m(null), m(null)])).toBe(1);
  });
  it('finds photos by name or by style number', () => {
    const files = ['KL-1-2.jpg', 'KL-1.jpg', 'KL-1-10.jpg', 'KL-12.jpg', 'KL-1-1-3.jpg', 'side.PNG'].map((name) => ({ name }));
    expect(photosFor({ sku: 'KL-1', photoNames: [], draft: null }, files).files.map((f) => f.name)).toEqual(['KL-1.jpg', 'KL-1-2.jpg', 'KL-1-10.jpg']);
    expect(photosFor({ sku: 'KL-1', photoNames: ['side.png', 'x.jpg'], draft: null }, files)).toEqual({ files: [{ name: 'side.PNG' }], missing: ['x.jpg'] });
  });
});
