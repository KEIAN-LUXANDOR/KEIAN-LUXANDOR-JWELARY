import type { Metadata } from 'next';
import DiamondGoldPage from '@/views/store/DiamondGoldPage';
import { METAL_CATEGORIES } from '@/components/catalog/categoryConfig';

const category = METAL_CATEGORIES.gold;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /diamond-gold
// The page itself is in src/views/store/DiamondGoldPage.tsx
export default function Page() {
  return <DiamondGoldPage />;
}
