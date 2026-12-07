import type { Metadata } from 'next';
import DiamondWhitePage from '@/views/store/DiamondWhitePage';
import { METAL_CATEGORIES } from '@/components/catalog/categoryConfig';

const category = METAL_CATEGORIES.white;

export const metadata: Metadata = { title: category.title, description: category.description };

// Address: /diamond-white
// The page itself is in src/views/store/DiamondWhitePage.tsx
export default function Page() {
  return <DiamondWhitePage />;
}
