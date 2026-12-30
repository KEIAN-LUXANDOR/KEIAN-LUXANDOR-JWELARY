// Collections. Backend (V012 collections table): GET/POST /api/admin/collections, GET/PUT/DELETE /api/admin/collections/{id},
// GET/PUT /api/admin/collections/{id}/products. A product is in a collection when it has the collection's slug as a tag.
import { api } from './client';
import type { Resource } from './createResource';

export interface AdminCollection {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  seoTitle: string;
  metaDescription: string;
  active: boolean;
  position: number;
  /** Active products in the collection. */
  productCount: number;
}

export type CollectionInput = Omit<AdminCollection, 'id' | 'productCount'>;

interface ApiCollection {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
  active: boolean;
  position: number;
  productCount: number;
}

const BASE = '/admin/collections';
const fromApi = (c: ApiCollection): AdminCollection => ({
  id: String(c.id),
  slug: c.slug,
  name: c.name,
  description: c.description ?? '',
  imageUrl: c.imageUrl ?? '',
  seoTitle: c.seoTitle ?? '',
  metaDescription: c.metaDescription ?? '',
  active: c.active,
  position: c.position,
  productCount: c.productCount,
});
const toApi = (c: Partial<CollectionInput>) => ({
  name: c.name,
  slug: c.slug,
  description: c.description,
  imageUrl: c.imageUrl,
  seoTitle: c.seoTitle,
  metaDescription: c.metaDescription,
  active: c.active,
  position: c.position,
});

export const collectionService: Resource<AdminCollection> = {
  list: async () => (await api.get<ApiCollection[]>(BASE)).map(fromApi),
  get: async (id) => fromApi(await api.get<ApiCollection>(`${BASE}/${id}`)),
  create: async (input) => fromApi(await api.post<ApiCollection>(BASE, toApi(input))),
  update: async (id, patch) => {
    const current = fromApi(await api.get<ApiCollection>(`${BASE}/${id}`));
    return fromApi(await api.put<ApiCollection>(`${BASE}/${id}`, toApi({ ...current, ...patch })));
  },
  remove: (id) => api.delete<void>(`${BASE}/${id}`),
};

/** Ids of the products in a collection. */
export const getCollectionProducts = async (id: string): Promise<string[]> =>
  (await api.get<{ productIds: number[] }>(`${BASE}/${id}/products`)).productIds.map(String);

/** Sets exactly which products are in a collection. */
export const setCollectionProducts = async (id: string, productIds: string[]): Promise<string[]> =>
  (await api.put<{ productIds: number[] }>(`${BASE}/${id}/products`, { productIds: productIds.map(Number) })).productIds.map(String);
