// PAGE: ReturnPolicyPage  →  src/components/info/ReturnPolicyPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ReturnPolicyPage from '@/components/info/ReturnPolicyPage';
import { INFO_PAGES } from '@/config/infoPages';

export const metadata: Metadata = { alternates: { canonical: '/return-policy' }, title: INFO_PAGES['return-policy'].title, description: INFO_PAGES['return-policy'].description };

// Address: /return-policy
export default function Page() {
  return <ReturnPolicyPage />;
}
