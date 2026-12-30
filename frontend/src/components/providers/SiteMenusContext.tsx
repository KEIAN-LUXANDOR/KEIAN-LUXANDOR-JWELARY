'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { NAV_MENUS } from '@/config/navigation';
import { FOOTER_COLUMNS } from '@/config/footer';
import type { FooterColumn, NavMenu } from '@/lib/types/common';

interface SiteMenusValue {
  main: NavMenu[];
  footer: FooterColumn[];
}

// The menus from Admin → Menus (loaded on the server in app/(shop)/layout.tsx); built-in ones until saved.
const SiteMenusContext = createContext<SiteMenusValue>({ main: NAV_MENUS, footer: FOOTER_COLUMNS });

export function SiteMenusProvider({ menus, children }: { menus?: SiteMenusValue; children: ReactNode }) {
  return <SiteMenusContext.Provider value={menus ?? { main: NAV_MENUS, footer: FOOTER_COLUMNS }}>{children}</SiteMenusContext.Provider>;
}

/** The top menu (also used on phones). */
export const useMainMenu = (): NavMenu[] => useContext(SiteMenusContext).main;
/** The footer link columns. */
export const useFooterMenu = (): FooterColumn[] => useContext(SiteMenusContext).footer;
