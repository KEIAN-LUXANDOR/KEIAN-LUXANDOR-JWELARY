// PAGE: CollectionEditorPage  →  src/components/admin/CollectionEditorPage.tsx
import type { Metadata } from 'next';
import CollectionEditorPage from '@/components/admin/CollectionEditorPage';

export const metadata: Metadata = { title: 'Add collection' };

// Address: /admin/collections/new
export default function Page() {
  return <CollectionEditorPage />;
}
