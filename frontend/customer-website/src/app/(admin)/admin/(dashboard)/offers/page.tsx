import type { Metadata } from 'next';
import OfferManager from '@/components/admin/offers/OfferManager';

export const metadata: Metadata = { title: 'Offers' };

// Address: /offers
export default function Page() {
  return <OfferManager />;
}
