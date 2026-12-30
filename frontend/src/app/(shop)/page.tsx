// PAGE: HomePage  →  src/components/home/HomePage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import HomePage from '@/components/home/HomePage';

export const metadata: Metadata = { alternates: { canonical: '/' } };

// Address: /
export default function Page() {
  return <HomePage />;
}
