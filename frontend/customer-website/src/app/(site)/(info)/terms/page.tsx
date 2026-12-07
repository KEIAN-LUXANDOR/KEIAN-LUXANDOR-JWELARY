import type { Metadata } from 'next';
import TermsPage from '@/views/info/TermsPage';

export const metadata: Metadata = { title: 'Terms & Conditions', description: 'The terms for using the Keian Luxandor website and buying from us.' };

// Address: /terms
// The page itself is in src/views/info/TermsPage.tsx (text in src/lib/data/infoPages.ts → 'terms')
export default function Page() {
  return <TermsPage />;
}
