import type { Metadata } from 'next';
import ContactUsPage from '@/views/info/ContactUsPage';

export const metadata: Metadata = { title: 'Contact Us' };

// Address: /contact
// The page itself is in src/views/info/ContactUsPage.tsx
export default function Page() {
  return <ContactUsPage />;
}
