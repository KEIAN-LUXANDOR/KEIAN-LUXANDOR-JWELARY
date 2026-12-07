import type { Metadata } from 'next';
import DiamondSilverPage from '@/views/store/DiamondSilverPage';
import { METAL_CATEGORIES } from '@/components/catalog/categoryConfig';

const category = METAL_CATEGORIES.silver;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /diamond-silver
// The page itself is in src/views/store/DiamondSilverPage.tsx
export default function Page() {
  return <DiamondSilverPage />;
}
