// PAGE: AboutUsPage  →  src/components/info/AboutUsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import AboutUsPage from '@/components/info/AboutUsPage';

export const metadata: Metadata = { alternates: { canonical: '/about' }, title: 'Our Story', description: 'Keian Luxandor is a jewelry studio in Surat, India. We make lab-grown diamond jewelry in solid gold to order, in US ring sizes.' };

// Address: /about
export default function Page() {
  return <AboutUsPage />;
}
