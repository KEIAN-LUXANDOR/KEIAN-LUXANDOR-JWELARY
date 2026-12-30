// PAGE: PrivacyPolicyPage  →  src/components/info/PrivacyPolicyPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import PrivacyPolicyPage from '@/components/info/PrivacyPolicyPage';
import { INFO_PAGES } from '@/config/infoPages';

export const metadata: Metadata = { alternates: { canonical: '/privacy-policy' }, title: INFO_PAGES['privacy-policy'].title, description: INFO_PAGES['privacy-policy'].description };

// Address: /privacy-policy
export default function Page() {
  return <PrivacyPolicyPage />;
}
