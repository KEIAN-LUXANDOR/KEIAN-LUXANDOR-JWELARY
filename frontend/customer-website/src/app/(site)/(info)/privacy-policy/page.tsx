import type { Metadata } from 'next';
import PrivacyPolicyPage from '@/views/info/PrivacyPolicyPage';

export const metadata: Metadata = { title: 'Privacy Policy' };

// Address: /privacy-policy
// The page itself is in src/views/info/PrivacyPolicyPage.tsx
export default function Page() {
  return <PrivacyPolicyPage />;
}
