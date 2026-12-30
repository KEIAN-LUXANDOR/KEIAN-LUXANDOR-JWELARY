'use client';

import { createContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import usePersistentState from '@/lib/hooks/usePersistentState';
import useAccountList from '@/components/providers/useAccountList';
import { accountWishlist } from '@/lib/api/wishlist';
import { getProductsByIds } from '@/lib/api/products';
import type { Product } from '@/lib/types/product';

export interface WishlistContextValue {
  wishlist: Product[];
  ready: boolean;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (id: string) => boolean;
}

export const WishlistContext = createContext<WishlistContextValue | null>(null);

/** Saved (favourite) products: kept in the browser, and in the customer's account while signed in (useAccountList). */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist, localReady] = usePersistentState<Product[]>('shop.wishlist', []);
  const { change, settled } = useAccountList(accountWishlist, wishlist, setWishlist, localReady);
  const ready = localReady && settled;

  // Once per visit: today's price, photo and address for the saved pieces.
  const refreshed = useRef(false);
  useEffect(() => {
    if (!localReady || refreshed.current || !wishlist.length) return;
    refreshed.current = true;
    getProductsByIds(wishlist.map((p) => p.id))
      .then((latest) => setWishlist((list) => list.map((p) => latest.get(p.id) ?? p)))
      .catch(() => {});
  }, [localReady, wishlist, setWishlist]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      wishlist,
      ready,
      toggleWishlist: (product) => {
        const saved = wishlist.some((p) => p.id === product.id);
        change((list) => {
          const others = list.filter((p) => p.id !== product.id);
          return saved ? others : [...others, product];
        });
      },
      isWishlisted: (id) => wishlist.some((p) => p.id === id),
    }),
    [wishlist, ready, change],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
