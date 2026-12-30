// ─────────────────────────────────────────────────────────────
// Standard list / get / create / update / delete for one kind of record.
// Each feature service is built from this, e.g.
//   export const couponService = createResource<Coupon>('coupons', '/admin/coupons');
// → GET/POST /api/admin/coupons, GET/PUT/DELETE /api/admin/coupons/{id}
// ─────────────────────────────────────────────────────────────
import { mockDb } from '@/lib/mock/admin/db';
import type { CollectionName, MockDatabase } from '@/lib/mock/admin/seed';
import type { Entity } from '@/lib/types/admin';
import { createId } from '@/lib/text';
import { api, useBackend } from './client';

export interface Resource<T extends Entity> {
  list: () => Promise<T[]>;
  get: (id: string) => Promise<T | null>;
  create: (input: Omit<T, 'id'>) => Promise<T>;
  update: (id: string, patch: Partial<T>) => Promise<T>;
  remove: (id: string) => Promise<void>;
}

/**
 * `fullUpdate`: the backend's PUT needs the whole record (e.g. banners), so `update` loads it first
 * and sends it with the changes merged in. Lets screens send small patches like { active: false }.
 */
export function createResource<T extends Entity>(collection: CollectionName, endpoint: string, idPrefix = collection.slice(0, 3), fullUpdate = false): Resource<T> {
  if (useBackend) {
    const url = (id: string) => `${endpoint}/${encodeURIComponent(id)}`;
    return {
      list: () => api.get<T[]>(endpoint),
      get: (id) => api.get<T>(url(id)),
      create: (input) => api.post<T>(endpoint, input),
      update: async (id, patch) => api.put<T>(url(id), fullUpdate ? { ...(await api.get<T>(url(id))), ...patch } : patch),
      remove: (id) => api.delete<void>(url(id)),
    };
  }
  type Row = MockDatabase[typeof collection][number];
  return {
    list: () => mockDb.list(collection) as unknown as Promise<T[]>,
    get: (id) => mockDb.get(collection, id) as unknown as Promise<T | null>,
    create: (input) => mockDb.create(collection, { ...input, id: createId(idPrefix) } as unknown as Row) as unknown as Promise<T>,
    update: (id, patch) => mockDb.update(collection, id, patch as Partial<Row>) as unknown as Promise<T>,
    remove: (id) => mockDb.remove(collection, id),
  };
}
