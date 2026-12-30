// Website menus. Backend (V012 site_menus): GET/PUT/DELETE /api/admin/menus/{main|footer}.
// 404 on GET = nothing saved yet: the website uses its built-in menu (config/navigation.ts, config/footer.ts).
import { api } from './client';
import type { FooterColumn, NavMenu } from '@/lib/types/common';

export type MenuKey = 'main' | 'footer';
export type MenuItems<K extends MenuKey> = K extends 'main' ? NavMenu[] : FooterColumn[];

interface SavedMenu<T> {
  key: MenuKey;
  items: T;
  updatedAt: string | null;
}

/** The saved menu, or null when nothing is saved (the website shows the built-in one). */
export async function getMenu<K extends MenuKey>(key: K): Promise<{ items: MenuItems<K>; updatedAt: string | null } | null> {
  try {
    const saved = await api.get<SavedMenu<MenuItems<K>>>(`/admin/menus/${key}`);
    return { items: saved.items, updatedAt: saved.updatedAt };
  } catch (e) {
    if ((e as { status?: number }).status === 404) return null;
    throw e;
  }
}

export async function saveMenu<K extends MenuKey>(key: K, items: MenuItems<K>): Promise<string | null> {
  return (await api.put<SavedMenu<MenuItems<K>>>(`/admin/menus/${key}`, { items })).updatedAt;
}

/** Back to the website's built-in menu. */
export const resetMenu = (key: MenuKey): Promise<void> => api.delete<void>(`/admin/menus/${key}`);
