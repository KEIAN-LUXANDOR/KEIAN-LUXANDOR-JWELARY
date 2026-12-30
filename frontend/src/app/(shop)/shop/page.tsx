// PAGE: ShopPage  →  src/components/catalog/ShopPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ShopPage from '@/components/catalog/ShopPage';

export const metadata: Metadata = { alternates: { canonical: '/shop' }, title: 'Shop All Jewelry', description: 'All Keian Luxandor jewelry: rings, earrings, bracelets and pendants with lab-grown diamonds in 9K, 14K and 18K gold.' };

// Address: /shop  (all products from GET /api/products)
export default function Page() {
  return <ShopPage />;
}
