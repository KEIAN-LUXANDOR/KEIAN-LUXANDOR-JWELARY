// The signed-in customer's saved bag. Backend, through src/app/api/account/[...path]:
//   GET  /api/account/me/cart        → [{ productId, metal, size, qty }]
//   PUT  /api/account/me/cart        → replaces it
//   POST /api/account/me/cart/merge  → adds the bag filled before signing in
import { apiGet, apiPost, apiPut } from './client';
import { getProductsByIds } from './products';
import { nameFor, priceFor } from '@/lib/catalog/product';
import type { AccountList } from '@/components/providers/useAccountList';
import type { CartItem } from '@/lib/types/cart';

export interface CartLine {
  productId: number;
  metal: string | null;
  size: string | null;
  qty: number;
}

/** What is saved: product ids and choices, never prices. Demo products (ids like "rings--0") can't be saved. */
const toLines = (cart: CartItem[]): CartLine[] =>
  cart.filter((i) => /^\d+$/.test(i.product.id)).map((i) => ({ productId: Number(i.product.id), metal: i.product.metal || null, size: i.size, qty: i.qty }));

/** Saved lines → bag items with today's name, photo and price. Products no longer on the website are left out. */
async function loadCartItems(lines: CartLine[]): Promise<CartItem[]> {
  const products = await getProductsByIds(lines.map((l) => String(l.productId)));
  return lines.flatMap((line) => {
    const product = products.get(String(line.productId));
    if (!product) return [];
    const metal = line.metal || product.metal;
    return [{ product: { ...product, metal, name: nameFor(product, metal), price: priceFor(product, metal, line.size) }, qty: line.qty, size: line.size }];
  });
}

export const accountCart: AccountList<CartItem, CartLine> = {
  syncKey: 'shop.cart.sync',
  toSaved: toLines,
  get: () => apiGet('/account/me/cart'),
  save: (lines) => apiPut('/account/me/cart', lines),
  merge: (lines) => apiPost('/account/me/cart/merge', lines),
  load: loadCartItems,
};
