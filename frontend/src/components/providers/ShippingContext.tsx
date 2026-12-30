'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_SHIPPING, shippingDetail, shippingHeadline, shippingShort, type ShippingRules } from '@/lib/shop/shipping';

// Shipping charges from Admin → Settings (loaded on the server in app/(shop)/layout.tsx).
const ShippingContext = createContext<ShippingRules>(DEFAULT_SHIPPING);

export function ShippingProvider({ rules, children }: { rules?: ShippingRules; children: ReactNode }) {
  return <ShippingContext.Provider value={rules ?? DEFAULT_SHIPPING}>{children}</ShippingContext.Provider>;
}

export const useShippingRules = (): ShippingRules => useContext(ShippingContext);

const TEXTS = { headline: shippingHeadline, short: shippingShort, detail: shippingDetail };

/** The shipping promise as text; works inside server and client components. */
export function ShippingText({ kind }: { kind: keyof typeof TEXTS }) {
  return <>{TEXTS[kind](useShippingRules())}</>;
}
