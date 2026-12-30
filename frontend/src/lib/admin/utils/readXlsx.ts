// Reads the first table of an Excel file (.xlsx) as CSV text, so the import treats Excel and CSV the same.
// An .xlsx file is a ZIP with XML files inside; browsers can unpack both, so no extra package is needed.

/** Excel files start with "PK" (ZIP). */
export const isXlsx = (bytes: ArrayBuffer): boolean => {
  const b = new Uint8Array(bytes, 0, Math.min(4, bytes.byteLength));
  return b[0] === 0x50 && b[1] === 0x4b;
};
/** The old Excel format (.xls) can't be read. */
export const isOldXls = (bytes: ArrayBuffer): boolean => {
  const b = new Uint8Array(bytes, 0, Math.min(4, bytes.byteLength));
  return b[0] === 0xd0 && b[1] === 0xcf;
};

type Unpack = (name: string) => Promise<string | null>;

async function inflate(data: Uint8Array<ArrayBuffer>): Promise<string> {
  const stream = new DecompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();
  void writer.write(data).catch(() => {});
  void writer.close().catch(() => {});
  return new Response(stream.readable).text();
}

/** Finds the files of the ZIP by the list at its end. */
function openZip(bytes: ArrayBuffer): Unpack {
  const view = new DataView(bytes);
  let end = bytes.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('Not a ZIP file');
  const files = new Map<string, { method: number; size: number; at: number }>();
  let at = view.getUint32(end + 16, true);
  for (let i = view.getUint16(end + 10, true); i > 0; i--) {
    const nameLength = view.getUint16(at + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(bytes, at + 46, nameLength));
    files.set(name, { method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), at: view.getUint32(at + 42, true) });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return async (name) => {
    const f = files.get(name);
    if (!f) return null;
    const start = f.at + 30 + view.getUint16(f.at + 26, true) + view.getUint16(f.at + 28, true);
    const data = new Uint8Array(bytes, start, f.size);
    return f.method === 0 ? new TextDecoder().decode(data) : inflate(data);
  };
}

const all = (node: Document | Element, tag: string) => [...node.getElementsByTagNameNS('*', tag)];
const xml = (text: string) => new DOMParser().parseFromString(text, 'application/xml');
/** Text of a cell. Formatted text comes in parts; phonetic hints (rPh) are left out. */
const textOf = (node: Element) => all(node, 't').filter((t) => t.parentElement?.localName !== 'rPh').map((t) => t.textContent ?? '').join('');
/** "C5" → 2 */
const columnOf = (ref: string) => [...ref.replace(/\d+$/, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
const quote = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/** The sheet named `sheet`, or the first one. Row numbers stay the same as in Excel. */
export async function xlsxToCsv(bytes: ArrayBuffer, sheet = 'Products'): Promise<string> {
  const unpack = openZip(bytes);
  const [book, links, shared] = await Promise.all(['xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/sharedStrings.xml'].map(unpack));
  if (!book || !links) throw new Error('Not an Excel file');
  const sheets = all(xml(book), 'sheet');
  const chosen = sheets.find((s) => s.getAttribute('name')?.trim().toLowerCase() === sheet.toLowerCase()) ?? sheets[0];
  const id = [...(chosen?.attributes ?? [])].find((a) => a.localName === 'id')?.value;
  const target = all(xml(links), 'Relationship').find((r) => r.getAttribute('Id') === id)?.getAttribute('Target') ?? '';
  const content = await unpack(target.startsWith('/') ? target.slice(1) : `xl/${target}`);
  if (!content) throw new Error('The sheet is missing');
  const strings = shared ? all(xml(shared), 'si').map(textOf) : [];

  const lines: string[] = [];
  all(xml(content), 'row').forEach((row, i) => {
    const cells: string[] = [];
    all(row, 'c').forEach((c, j) => {
      const type = c.getAttribute('t');
      const raw = all(c, 'v')[0]?.textContent ?? '';
      let value = raw;
      if (type === 's') value = strings[Number(raw)] ?? '';
      else if (type === 'inlineStr') value = textOf(c);
      else if ((!type || type === 'n') && raw) value = String(Number(Number(raw).toPrecision(15))); // 1.1499999999999999 → 1.15
      const ref = c.getAttribute('r');
      cells[ref ? columnOf(ref) : j] = value;
    });
    lines[Number(row.getAttribute('r') ?? i + 1) - 1] = Array.from(cells, (v) => quote(v ?? '')).join(',');
  });
  return Array.from(lines, (l) => l ?? '').join('\n');
}
