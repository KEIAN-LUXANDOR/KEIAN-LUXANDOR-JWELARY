'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { SiteImages } from '@/lib/shop/siteImages';

// Pictures from Admin → Pages (loaded on the server in app/(shop)/layout.tsx). Used for the logos.
const SiteImagesContext = createContext<SiteImages>({});

export function SiteImagesProvider({ images, children }: { images?: SiteImages; children: ReactNode }) {
  return <SiteImagesContext.Provider value={images ?? {}}>{children}</SiteImagesContext.Provider>;
}

export const useSiteImages = (): SiteImages => useContext(SiteImagesContext);
