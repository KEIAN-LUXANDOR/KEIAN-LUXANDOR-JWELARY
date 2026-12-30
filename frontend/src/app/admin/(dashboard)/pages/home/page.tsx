// PAGE: HomePage  →  src/components/admin/pages/HomePage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import HomePage from '@/components/admin/pages/HomePage';

export const metadata: Metadata = { title: 'Home Page' };

// Address: /admin/pages/home
export default function Page() {
  return <HomePage />;
}
