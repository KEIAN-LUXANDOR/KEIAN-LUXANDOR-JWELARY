import type { ComponentProps } from 'react';
import { getServerProducts } from '@/lib/server/catalog';
import CollectionPageClient from './CollectionPageClient';

type Props = Omit<ComponentProps<typeof CollectionPageClient>, 'initialProducts'>;

/**
 * Shared layout for every listing page: rings, diamond-gold, collections/…
 * The products are loaded on the server, so the page that search engines receive already lists them
 * (names, prices, links). Filters and sorting then work in the browser (CollectionPageClient).
 */
export default async function CollectionPage(props: Props) {
  const initialProducts = (await getServerProducts(JSON.stringify(props.query))) ?? undefined;
  return <CollectionPageClient {...props} initialProducts={initialProducts} />;
}
