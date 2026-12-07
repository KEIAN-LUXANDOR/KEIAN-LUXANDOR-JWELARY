import type { Metadata } from 'next';
import PricingManager from '@/components/admin/pricing/PricingManager';

export const metadata: Metadata = { title: 'Pricing' };

// Address: /pricing
export default function Page() {
  return <PricingManager />;
}
