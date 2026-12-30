// PAGE: DiamondRosePage  →  src/components/catalog/DiamondRosePage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import DiamondRosePage from '@/components/catalog/DiamondRosePage';
import { METAL_CATEGORIES } from '@/config/categories';

const category = METAL_CATEGORIES.rose;

export const metadata: Metadata = { alternates: { canonical: '/diamond-rose' }, title: category.title, description: category.description };

// Address: /diamond-rose
export default function Page() {
  return <DiamondRosePage />;
}
