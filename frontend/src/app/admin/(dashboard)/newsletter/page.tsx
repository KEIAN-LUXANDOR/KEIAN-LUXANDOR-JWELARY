// PAGE: NewsletterPage  →  src/components/admin/NewsletterPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import NewsletterPage from '@/components/admin/NewsletterPage';

export const metadata: Metadata = { title: 'Newsletter' };

// Address: /admin/newsletter
export default function Page() {
  return <NewsletterPage />;
}
