// PAGE: PricingPage  →  src/components/admin/PricingPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import PricingPage from '@/components/admin/PricingPage';

export const metadata: Metadata = { title: 'Pricing' };

// Address: /pricing
export default function Page() {
  return <PricingPage />;
}
