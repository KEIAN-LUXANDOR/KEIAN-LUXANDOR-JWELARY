// PAGE: DiamondWhitePage  →  src/components/catalog/DiamondWhitePage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import DiamondWhitePage from '@/components/catalog/DiamondWhitePage';
import { METAL_CATEGORIES } from '@/config/categories';

const category = METAL_CATEGORIES.white;

export const metadata: Metadata = { alternates: { canonical: '/diamond-white' }, title: category.title, description: category.description };

// Address: /diamond-white
export default function Page() {
  return <DiamondWhitePage />;
}
