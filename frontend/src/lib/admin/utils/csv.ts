// Export a table to a CSV file the browser downloads (opens in Excel / Google Sheets; the first bytes tell Excel it is UTF-8).
const escape = (value: unknown): string => {
  let s = value == null ? '' : String(value);
  // Text a customer typed must never run as a formula in Excel (=…, +…, -…, @…). Real numbers are left alone.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const toCsv = (headers: string[], rows: unknown[][]): string => [headers, ...rows].map((r) => r.map(escape).join(',')).join('\n');

export const downloadCsv = (filename: string, headers: string[], rows: unknown[][]): void => {
  const blob = new Blob(['\ufeff', toCsv(headers, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
