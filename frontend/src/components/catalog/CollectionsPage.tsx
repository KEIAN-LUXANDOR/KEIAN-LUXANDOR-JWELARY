import { notFound } from 'next/navigation';
import CollectionPage from './CollectionPage';
import { isKnownCollection } from '@/lib/server/collections';
import { collectionQuery } from '@/lib/api/categories';
import { getCollectionTitle } from '@/lib/catalog/collectionTitle';
import { getSiteCollection } from '@/lib/server/siteContent';

// Shown at: /collections/gifts, /collections/engagement-rings … (menu collections and Admin → Collections)
// Rings, earrings, necklaces, bracelets, pendants and the four metals have their own folders.
export default async function CollectionsPage({ slug }: { slug: string }) {
  if (!(await isKnownCollection(slug))) notFound(); // an invented address
  const collection = await getSiteCollection(slug); // name and description from Admin → Collections, when made there
  const title = collection?.name || getCollectionTitle(slug);
  const crumbs = [{ label: 'Shop', to: '/shop' }, { label: title }]; // Home / Shop / Gifts
  return <CollectionPage key={slug} title={title} description={collection?.description ?? undefined} crumbs={crumbs} query={collectionQuery(slug)} />;
}
