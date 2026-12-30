// PAGE: ShippingPolicyPage  →  src/components/info/ShippingPolicyPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ShippingPolicyPage from '@/components/info/ShippingPolicyPage';
import { INFO_PAGES } from '@/config/infoPages';

export const metadata: Metadata = { alternates: { canonical: '/shipping-policy' }, title: INFO_PAGES['shipping-policy'].title, description: INFO_PAGES['shipping-policy'].description };

// Address: /shipping-policy
export default function Page() {
  return <ShippingPolicyPage />;
}
