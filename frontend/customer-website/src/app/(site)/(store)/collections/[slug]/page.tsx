import type { Metadata } from 'next';
import CollectionsPage from '@/views/store/CollectionsPage';
import { getCollectionTitle } from '@/components/catalog/collectionTitle';

export async function generateMetadata({ params }: PageProps<'/collections/[slug]'>): Promise<Metadata> {
  return { title: getCollectionTitle((await params).slug) };
}

// Address: /collections/gifts, /collections/engagement-rings … (menu collections)
// The page itself is in src/views/store/CollectionsPage.tsx
export default async function Page({ params }: PageProps<'/collections/[slug]'>) {
  const { slug } = await params;
  return <CollectionsPage slug={slug} />;
}
