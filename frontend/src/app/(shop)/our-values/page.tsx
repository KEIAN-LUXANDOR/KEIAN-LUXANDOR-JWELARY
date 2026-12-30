// PAGE: OurValuesPage  →  src/components/info/OurValuesPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import OurValuesPage from '@/components/info/OurValuesPage';

export const metadata: Metadata = { alternates: { canonical: '/our-values' }, title: 'Our Promise', description: 'What comes with every Keian Luxandor piece: lab-grown diamonds, made to order, limited lifetime warranty, insured shipping and 15-day returns.' };

// Address: /our-values
export default function Page() {
  return <OurValuesPage />;
}
