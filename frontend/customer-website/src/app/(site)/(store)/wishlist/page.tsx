import type { Metadata } from 'next';
import WishlistPage from '@/views/store/WishlistPage';

export const metadata: Metadata = { title: 'Wishlist' };

// Address: /wishlist
// The page itself is in src/views/store/WishlistPage.tsx
export default function Page() {
  return <WishlistPage />;
}
