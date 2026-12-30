// PAGE: CollectionsPage  →  src/components/admin/CollectionsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import CollectionsPage from '@/components/admin/CollectionsPage';

export const metadata: Metadata = { title: 'Collections' };

// Address: /admin/collections
export default function Page() {
  return <CollectionsPage />;
}
