import type { Metadata } from 'next';
import FaqPage from '@/views/info/FaqPage';

export const metadata: Metadata = { title: 'FAQ', description: 'Answers to common questions about Keian Luxandor jewelry, orders and care.' };

// Address: /faq
// The page itself is in src/views/info/FaqPage.tsx (text in src/lib/data/infoPages.ts → 'faq')
export default function Page() {
  return <FaqPage />;
}
