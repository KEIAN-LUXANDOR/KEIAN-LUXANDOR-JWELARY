// PAGE: AccessibilityPage  →  src/components/info/AccessibilityPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import AccessibilityPage from '@/components/info/AccessibilityPage';
import { INFO_PAGES } from '@/config/infoPages';

export const metadata: Metadata = { alternates: { canonical: '/accessibility' }, title: INFO_PAGES['accessibility'].title, description: INFO_PAGES['accessibility'].description };

// Address: /accessibility
export default function Page() {
  return <AccessibilityPage />;
}
