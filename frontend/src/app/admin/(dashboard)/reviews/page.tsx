// PAGE: ReviewsPage  →  src/components/admin/ReviewsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ReviewsPage from '@/components/admin/ReviewsPage';

export const metadata: Metadata = { title: 'Reviews' };

// Address: /reviews
export default function Page() {
  return <ReviewsPage />;
}
