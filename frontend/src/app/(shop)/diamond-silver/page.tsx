// PAGE: DiamondSilverPage  →  src/components/catalog/DiamondSilverPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import DiamondSilverPage from '@/components/catalog/DiamondSilverPage';
import { METAL_CATEGORIES } from '@/config/categories';

const category = METAL_CATEGORIES.silver;

export const metadata: Metadata = { alternates: { canonical: '/diamond-silver' }, title: category.title, description: category.description };

// Address: /diamond-silver
export default function Page() {
  return <DiamondSilverPage />;
}
