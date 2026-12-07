import type { Metadata } from 'next';
import ShopWithConfidencePage from '@/views/info/ShopWithConfidencePage';

export const metadata: Metadata = { title: 'Shop with Confidence' };

// Address: /shop-with-confidence
// The page itself is in src/views/info/ShopWithConfidencePage.tsx
export default function Page() {
  return <ShopWithConfidencePage />;
}
