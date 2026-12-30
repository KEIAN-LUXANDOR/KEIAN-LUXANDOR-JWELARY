// Reads a CSV file made in Excel, Google Sheets or by hand.

/** Excel on Windows can save "CSV" in the old Windows letters instead of UTF-8: é would break. */
export function decodeCsv(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

/** Excel uses ; instead of , in some countries, and copied tables use tabs. The heading row shows which. */
function separatorOf(text: string): string {
  const heading = text.replace(/"[^"]*"/g, '').split(/\r?\n/, 1)[0];
  const count = (c: string) => heading.split(c).length;
  return [',', ';', '\t'].reduce((best, c) => (count(c) > count(best) ? c : best));
}

/** Rows of cells with their line in the sheet (1 = headings). Empty rows are left out. Text in "quotes" may hold commas and new lines. */
export function parseCsv(input: string): { line: number; cells: string[] }[] {
  const text = input.replace(/^\ufeff/, '');
  const sep = separatorOf(text);
  const rows: string[][] = [[]];
  let cell = '';
  let quoted = false;
  const endCell = () => {
    rows[rows.length - 1].push(cell.trim());
    cell = '';
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (c === '"' && !cell.trim()) {
      cell = '';
      quoted = true;
    } else if (c === sep) endCell();
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      endCell();
      rows.push([]);
    } else cell += c;
  }
  endCell();
  return rows.map((cells, i) => ({ line: i + 1, cells })).filter((r) => r.cells.some(Boolean));
}
