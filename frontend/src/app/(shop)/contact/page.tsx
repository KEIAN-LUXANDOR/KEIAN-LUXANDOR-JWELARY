// PAGE: ContactUsPage  →  src/components/contact/ContactUsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ContactUsPage from '@/components/contact/ContactUsPage';

export const metadata: Metadata = { alternates: { canonical: '/contact' }, title: 'Contact Us', description: 'Talk to a Keian Luxandor jewelry specialist by phone, email or appointment. Help with ring sizes, orders, gifts and custom designs.' };

// Address: /contact
export default function Page() {
  return <ContactUsPage />;
}
