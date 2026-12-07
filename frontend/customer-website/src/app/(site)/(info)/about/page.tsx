import type { Metadata } from 'next';
import AboutUsPage from '@/views/info/AboutUsPage';

export const metadata: Metadata = { title: 'Our Story' };

// Address: /about
// The page itself is in src/views/info/AboutUsPage.tsx
export default function Page() {
  return <AboutUsPage />;
}
