// PAGE: DiamondGoldPage  →  src/components/catalog/DiamondGoldPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import DiamondGoldPage from '@/components/catalog/DiamondGoldPage';
import { METAL_CATEGORIES } from '@/config/categories';

const category = METAL_CATEGORIES.gold;

export const metadata: Metadata = { alternates: { canonical: '/diamond-gold' }, title: category.title, description: category.description };

// Address: /diamond-gold
export default function Page() {
  return <DiamondGoldPage />;
}
