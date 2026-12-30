// The signed-in customer's saved wishlist: product ids. Backend, through src/app/api/account/[...path]:
//   GET / PUT /api/account/me/wishlist · POST /api/account/me/wishlist/merge (hearts given before signing in)
import { apiGet, apiPost, apiPut } from './client';
import { getProductsByIds } from './products';
import type { AccountList } from '@/components/providers/useAccountList';
import type { Product } from '@/lib/types/product';

export const accountWishlist: AccountList<Product, number> = {
  syncKey: 'shop.wishlist.sync',
  // Demo products (ids like "rings--0") can't be saved.
  toSaved: (list) => list.filter((p) => /^\d+$/.test(p.id)).map((p) => Number(p.id)),
  get: () => apiGet('/account/me/wishlist'),
  save: (ids) => apiPut('/account/me/wishlist', ids),
  merge: (ids) => apiPost('/account/me/wishlist/merge', ids),
  load: async (ids) => {
    const products = await getProductsByIds(ids.map(String));
    return ids.flatMap((id) => products.get(String(id)) ?? []);
  },
};
