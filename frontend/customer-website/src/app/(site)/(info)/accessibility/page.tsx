import type { Metadata } from 'next';
import AccessibilityPage from '@/views/info/AccessibilityPage';

export const metadata: Metadata = { title: 'Accessibility' };

// Address: /accessibility
// The page itself is in src/views/info/AccessibilityPage.tsx
export default function Page() {
  return <AccessibilityPage />;
}
