'use client';

import type { ReactNode } from 'react';
import { UIProvider } from './UIProvider';
import { AuthProvider } from '@/components/auth/AuthContext';
import { CartProvider } from '@/components/cart/CartContext';
import { WishlistProvider } from '@/components/wishlist/WishlistContext';

/** Every app-wide React context, in one place. Used by app/layout.tsx. */
export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <UIProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </UIProvider>
  );
}
