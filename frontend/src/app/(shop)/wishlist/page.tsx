// PAGE: WishlistPage  →  src/components/wishlist/WishlistPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import WishlistPage from '@/components/wishlist/WishlistPage';

export const metadata: Metadata = { robots: { index: false, follow: true }, title: 'Wishlist' };

// Address: /wishlist
export default function Page() {
  return <WishlistPage />;
}
