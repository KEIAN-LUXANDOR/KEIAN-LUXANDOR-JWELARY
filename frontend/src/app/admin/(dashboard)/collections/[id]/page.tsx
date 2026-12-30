// PAGE: CollectionEditorPage  →  src/components/admin/CollectionEditorPage.tsx
import type { Metadata } from 'next';
import CollectionEditorPage from '@/components/admin/CollectionEditorPage';

export const metadata: Metadata = { title: 'Edit collection' };

// Address: /admin/collections/[id]
export default async function Page({ params }: PageProps<'/admin/collections/[id]'>) {
  const { id } = await params;
  return <CollectionEditorPage key={id} id={id} />;
}
