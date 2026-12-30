// PAGE: ShopWithConfidencePage  →  src/components/info/ShopWithConfidencePage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ShopWithConfidencePage from '@/components/info/ShopWithConfidencePage';
import { INFO_PAGES } from '@/config/infoPages';

export const metadata: Metadata = { alternates: { canonical: '/shop-with-confidence' }, title: INFO_PAGES['shop-with-confidence'].title, description: INFO_PAGES['shop-with-confidence'].description };

// Address: /shop-with-confidence
export default function Page() {
  return <ShopWithConfidencePage />;
}
