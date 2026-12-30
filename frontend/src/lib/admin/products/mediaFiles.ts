// Reads what a product file shows from its name:
//   KLJ001@R-3.png                     → style KLJ001, rose gold, picture 3 (the names we use)
//   DDLR-001-01@R-#viwe3.png           → style DDLR-001, rose gold, picture 3 (the design studio's names)
// Y = yellow gold, R = rose gold, W = white gold, S = silver. Files without @ are ordinary photos.
export type FileColor = 'Yellow' | 'Rose' | 'White' | 'Silver';

export interface FileInfo {
  /** What stands before the @, e.g. "DDLR-001-01"; the whole name when there is no @. */
  label: string;
  color: FileColor | null;
  view: number;
  /** Not for the website: 3D files, drawings and the design sheet (DDLR-001@7.png has no color letter). */
  isPrivate: boolean;
}

const COLORS: Record<string, FileColor> = { Y: 'Yellow', R: 'Rose', W: 'White', S: 'Silver' };

const stemOf = (name: string) => name.replace(/^.*[\\/]/, '').replace(/\.[a-z0-9]+$/i, '').trim();

/** Gold color in a pasted link, e.g. https://…/KLJ001@Y-1.png, or in one of our own addresses, /media/KLJ001-Y-1.webp. */
export function colorInAddress(address: string): FileColor | null {
  let name = address.trim().replace(/[?#].*$/, '').replace(/^.*\//, '');
  try {
    name = decodeURIComponent(name); // cloud storage writes %40 for @
  } catch {
    // not encoded: use it as it is
  }
  return readFileName(name).color ?? COLORS[stemOf(name).match(/-([YRWS])-\d+$/)?.[1] ?? ''] ?? null;
}

/** A heavier video makes the product page slow; the studio's own files are 80 to 90 MB. */
export const HEAVY_VIDEO = 15 * 1024 * 1024;
export const isHeavyVideo = (f: { type: string; size: number }): boolean => f.type.startsWith('video/') && f.size > HEAVY_VIDEO;

export function readFileName(name: string): FileInfo {
  const stem = stemOf(name);
  const shown = /\.(jpe?g|png|webp|mp4|webm)$/i.test(name);
  const at = stem.indexOf('@');
  if (at < 0) return { label: stem, color: null, view: Number(stem.match(/(\d+)\D*$/)?.[1] ?? 0), isPrivate: !shown };
  const rest = stem.slice(at + 1);
  const color = COLORS[rest.match(/^\s*([YRWS])(?![a-z])/i)?.[1]?.toUpperCase() ?? ''] ?? null;
  return { label: stem.slice(0, at).trim(), color, view: Number(rest.match(/(\d+)\D*$/)?.[1] ?? 0), isPrivate: !shown || !color };
}

/** "DDLR-001-01" and "DDLR-001" belong to DDLR-001; "DDLR-0012" does not. */
export const belongsTo = (label: string, sku: string): boolean => {
  const [l, s] = [label.toLowerCase(), sku.trim().toLowerCase()];
  return Boolean(s) && l.startsWith(s) && /^([\s_(.-]+\d{1,2}\)?)?$/.test(l.slice(s.length));
};

/** Style number in the studio's names: the shortest text before the @ ("DDLR-001" of DDLR-001 and DDLR-001-01). */
export const styleNumberIn = (names: string[]): string =>
  names.filter((n) => n.includes('@')).map((n) => readFileName(n).label).sort((a, b) => a.length - b.length)[0] ?? '';

/** Website files only: the color shown first in the shop, then yellow, rose, white, silver; inside a color by picture number. 2 comes before 10. */
export function forWebsite<F extends { name: string }>(files: F[], first?: FileColor | null): F[] {
  const order = [first, 'Yellow', 'Rose', 'White', 'Silver', null];
  return files
    .map((file) => ({ file, info: readFileName(file.name) }))
    .filter((x) => !x.info.isPrivate)
    .sort((a, b) => order.indexOf(a.info.color) - order.indexOf(b.info.color) || (a.info.color ? a.info.view - b.info.view : 0) || stemOf(a.file.name).localeCompare(stemOf(b.file.name), 'en', { numeric: true }))
    .map((x) => x.file);
}

/** The main photo (lists, search, Google): the studio's last picture of the first color shows the piece from the front. Other photos: the first one. */
export const mainPhotoIndex = (list: { mediaType: string; metalTypeId: number | null }[]): number => {
  const first = list.findIndex((m) => m.mediaType === 'IMAGE');
  const color = list[first]?.metalTypeId;
  return color ? list.reduce((last, m, i) => (m.mediaType === 'IMAGE' && m.metalTypeId === color ? i : last), first) : first;
};

/** Name on the website, numbered by the backend: DDLR-001-R → DDLR-001-R-1.webp, DDLR-001-R-2.webp … */
export const storedName = (sku: string, color: FileColor | null): string => (color ? `${sku}-${color[0]}` : sku);

/** Every file that was dropped, also those inside dropped folders. */
export async function droppedFiles(data: DataTransfer): Promise<File[]> {
  const entries = [...data.items].map((i) => i.webkitGetAsEntry?.()).filter((e): e is FileSystemEntry => Boolean(e));
  if (!entries.some((e) => e.isDirectory)) return [...data.files];
  const read = async (entry: FileSystemEntry): Promise<File[]> => {
    if (entry.isFile) return [await new Promise<File>((ok, no) => (entry as FileSystemFileEntry).file(ok, no))];
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const inside: FileSystemEntry[] = [];
    for (;;) {
      const some = await new Promise<FileSystemEntry[]>((ok, no) => reader.readEntries(ok, no)); // at most 100 at a time
      if (!some.length) break;
      inside.push(...some);
    }
    return (await Promise.all(inside.map(read))).flat();
  };
  return (await Promise.all(entries.map(read))).flat();
}
