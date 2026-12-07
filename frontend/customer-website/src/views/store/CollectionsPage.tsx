import CollectionPage from '@/components/catalog/CollectionPage';
import { collectionQuery } from '@/components/catalog/categoryService';
import { getCollectionTitle } from '@/components/catalog/collectionTitle';

// Shown at: /collections/gifts, /collections/engagement-rings … (menu collections)
// Rings, earrings, necklaces, bracelets, pendants and the four metals have their own folders.
export default function CollectionsPage({ slug }: { slug: string }) {
  const title = getCollectionTitle(slug);
  const crumbs = [{ label: 'Shop', to: '/shop' }, { label: title }];   // Home / Shop / Gifts
  return <CollectionPage key={slug} title={title} crumbs={crumbs} query={collectionQuery(slug)} />;
}
