// Categories. Backend: GET/POST /api/admin/categories, GET/PUT/DELETE /api/admin/categories/{id}.
// The backend sends { id, name, slug, description, active, productCount }; the menu order is alphabetical
// (the table has no position column), so `position` is just the row number.
import { api } from './client';
import type { Resource } from './createResource';
import type { Category } from '@/lib/types/admin';

interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  active: boolean;
  productCount: number;
}

const BASE = '/admin/categories';
const toCategory = (c: ApiCategory, i = 0): Category => ({
  id: String(c.id),
  name: c.name,
  slug: c.slug,
  description: c.description ?? '',
  active: c.active,
  position: i + 1,
  productCount: c.productCount,
});
const toRequest = (c: Pick<Category, 'name' | 'slug' | 'description' | 'active'>) => ({ name: c.name, slug: c.slug, description: c.description, active: c.active });

export const categoryService: Resource<Category> = {
  list: async () => (await api.get<ApiCategory[]>(BASE)).map(toCategory),
  get: async (id) => toCategory(await api.get<ApiCategory>(`${BASE}/${id}`)),
  create: async (input) => toCategory(await api.post<ApiCategory>(BASE, toRequest(input))),
  update: async (id, patch) => {
    const current = toCategory(await api.get<ApiCategory>(`${BASE}/${id}`));
    return toCategory(await api.put<ApiCategory>(`${BASE}/${id}`, toRequest({ ...current, ...patch })));
  },
  remove: (id) => api.delete<void>(`${BASE}/${id}`),
};
