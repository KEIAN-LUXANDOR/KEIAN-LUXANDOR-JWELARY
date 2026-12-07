import type { Metadata } from 'next';
import OurValuesPage from '@/views/info/OurValuesPage';

export const metadata: Metadata = { title: 'Our Promise' };

// Address: /our-values
// The page itself is in src/views/info/OurValuesPage.tsx
export default function Page() {
  return <OurValuesPage />;
}
