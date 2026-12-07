import type { Metadata } from 'next';
import ShopPage from '@/views/store/ShopPage';

export const metadata: Metadata = { title: 'Shop All Jewelry', description: 'Every Keian Luxandor piece — rings, earrings, necklaces, bracelets and pendants.' };

// Address: /shop  (all products from GET /api/products)
// The page itself is in src/views/store/ShopPage.tsx
export default function Page() {
  return <ShopPage />;
}
