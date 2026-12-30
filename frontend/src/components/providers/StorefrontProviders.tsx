'use client';

import type { ReactNode } from 'react';
import { RegionProvider } from './RegionContext';
import { UIProvider } from './UIProvider';
import { AuthProvider } from '@/components/auth/AuthContext';
import { CartProvider } from '@/components/cart/CartContext';
import { WishlistProvider } from '@/components/wishlist/WishlistContext';
import { SiteMenusProvider } from './SiteMenusContext';
import { SiteImagesProvider } from './SiteImagesContext';
import { ShippingProvider } from './ShippingContext';
import type { SiteImages } from '@/lib/shop/siteImages';
import type { ShippingRules } from '@/lib/shop/shipping';
import type { FooterColumn, NavMenu } from '@/lib/types/common';

/** Every app-wide React context, in one place. Used by app/layout.tsx. */
/** `menus`, `shipping` and `images` come from the admin (loaded on the server). */
export default function StorefrontProviders({ children, menus, shipping, images }: { children: ReactNode; menus?: { main: NavMenu[]; footer: FooterColumn[] }; shipping?: ShippingRules; images?: SiteImages }) {
  return (
    <SiteImagesProvider images={images}>
    <SiteMenusProvider menus={menus}>
    <ShippingProvider rules={shipping}>
    <RegionProvider>
    <UIProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </UIProvider>
    </RegionProvider>
    </ShippingProvider>
    </SiteMenusProvider>
    </SiteImagesProvider>
  );
}
