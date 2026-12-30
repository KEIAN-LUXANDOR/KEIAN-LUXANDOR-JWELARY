// Saved menus (Admin → Menus) checked into the shapes the header and footer expect.
// The backend already rejects unknown fields and unsafe links; this only guards against missing parts.
import type { FooterColumn, FooterLink, MenuColumn, NavLinkItem, NavMenu } from '@/lib/types/common';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

const link = (v: unknown): NavLinkItem | null => (isObj(v) && str(v.label) && str(v.to) ? (v as unknown as NavLinkItem) : null);
const column = (v: unknown): MenuColumn | null =>
  isObj(v) ? { ...(v as unknown as MenuColumn), title: str(v.title), links: list(v.links).map(link).filter((l): l is NavLinkItem => l !== null) } : null;

/** null when the value isn't a usable menu (the built-in menu is used then). */
export function normalizeMenus(items: unknown): NavMenu[] | null {
  if (!Array.isArray(items) || items.length === 0) return null;
  const menus = items
    .filter(isObj)
    .filter((m) => str(m.label) && str(m.to))
    .map((m, i) => ({
      ...(m as unknown as NavMenu),
      id: str(m.id) || `menu-${i}`,
      columns: list(m.columns).map(column).filter((c): c is MenuColumn => c !== null),
      explore: link(m.explore) ?? undefined,
      feature: isObj(m.feature) && str(m.feature.title) && str(m.feature.to) ? (m.feature as unknown as NavMenu['feature']) : undefined,
    }));
  return menus.length ? menus : null;
}

export function normalizeFooter(items: unknown): FooterColumn[] | null {
  if (!Array.isArray(items) || items.length === 0) return null;
  const cols = items
    .filter(isObj)
    .map((c) => ({ title: str(c.title), links: list(c.links).filter((l): l is FooterLink => isObj(l) && Boolean(str(l.label))) }))
    .filter((c) => c.title);
  return cols.length ? cols : null;
}
