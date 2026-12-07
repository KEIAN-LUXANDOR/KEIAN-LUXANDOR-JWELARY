import type { Metadata } from 'next';
import ReturnPolicyPage from '@/views/info/ReturnPolicyPage';

export const metadata: Metadata = { title: 'Return Policy', description: 'How returns, exchanges and refunds work at Keian Luxandor.' };

// Address: /return-policy
// The page itself is in src/views/info/ReturnPolicyPage.tsx (text in src/lib/data/infoPages.ts → 'return-policy')
export default function Page() {
  return <ReturnPolicyPage />;
}
