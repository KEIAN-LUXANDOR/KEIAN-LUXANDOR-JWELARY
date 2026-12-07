import type { Metadata } from 'next';
import ReviewManager from '@/components/admin/reviews/ReviewManager';

export const metadata: Metadata = { title: 'Reviews' };

// Address: /reviews
export default function Page() {
  return <ReviewManager />;
}
