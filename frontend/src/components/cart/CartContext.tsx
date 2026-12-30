'use client';

import { createContext, useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import usePersistentState from '@/lib/hooks/usePersistentState';
import type { Product } from '@/lib/types/product';
import type { CartItem } from '@/lib/types/cart';
import { addItem, cartCount, cartSubtotal, itemKey, MAX_QTY } from '@/lib/shop/cart';
import { getProductsByIds } from '@/lib/api/products';
import { metalsOf, priceFor } from '@/lib/catalog/product';
import { accountCart } from '@/lib/api/cart';
import useAccountList from '@/components/providers/useAccountList';

export interface CartContextValue {
  cart: CartItem[];
  ready: boolean; // false until the bag has loaded (from this browser, or the account when signed in)
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product, qty?: number, size?: string | null) => void;
  setQty: (index: number, qty: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  /** Checks the bag against the website now: today's prices, and pieces that can't be ordered any more. */
  refreshCart: () => Promise<void>;
}

export const CartContext = createContext<CartContextValue | null>(null);

/** Shopping bag: kept in the browser, and in the customer's account while signed in (useAccountList). */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart, localReady] = usePersistentState<CartItem[]>('shop.cart', []);
  const { change, settled } = useAccountList(accountCart, cart, setCart, localReady);
  const ready = localReady && settled;

  // Today's price for every piece (by metal and size), and a mark on pieces that left the website.
  const refresh = useCallback(
    async (items: CartItem[]) => {
      const latest = await getProductsByIds(items.map((i) => i.product.id));
      setCart((c) => {
        let changed = false;
        const next = c.map((item) => {
          if (!items.some((i) => i.product.id === item.product.id)) return item; // added meanwhile
          const p = latest.get(item.product.id);
          const unavailable = !p || !metalsOf(p).includes(item.product.metal) || undefined;
          const price = p && !unavailable ? priceFor(p, item.product.metal, item.size) : item.product.price;
          if (price === item.product.price && unavailable === item.unavailable) return item;
          changed = true;
          return { ...item, unavailable, product: { ...item.product, price } };
        });
        return changed ? next : c;
      });
    },
    [setCart],
  );

  // Once per visit, so the bag and checkout never use an old price.
  const refreshed = useRef(false);
  useEffect(() => {
    if (!ready || refreshed.current || cart.length === 0) return;
    refreshed.current = true;
    refresh(cart).catch(() => {}); // server can't be reached: keep the bag as it is
  }, [ready, cart, refresh]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      ready,
      cartCount: cartCount(cart),
      cartTotal: cartSubtotal(cart),
      addToCart: (product, qty = 1, size = null) => change((c) => addItem(c, product, qty, size)),
      setQty: (index, qty) => {
        const key = cart[index] && itemKey(cart[index]);
        change((c) => c.map((i) => (itemKey(i) === key ? { ...i, qty: Math.min(MAX_QTY, Math.max(0, qty)) } : i)).filter((i) => i.qty > 0));
      },
      removeFromCart: (index) => {
        const key = cart[index] && itemKey(cart[index]);
        change((c) => c.filter((i) => itemKey(i) !== key));
      },
      clearCart: () => change(() => []),
      refreshCart: () => refresh(cart).catch(() => {}),
    }),
    [cart, ready, change, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
