import type { Metadata } from 'next';
import DiamondRosePage from '@/views/store/DiamondRosePage';
import { METAL_CATEGORIES } from '@/components/catalog/categoryConfig';

const category = METAL_CATEGORIES.rose;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /diamond-rose
// The page itself is in src/views/store/DiamondRosePage.tsx
export default function Page() {
  return <DiamondRosePage />;
}
