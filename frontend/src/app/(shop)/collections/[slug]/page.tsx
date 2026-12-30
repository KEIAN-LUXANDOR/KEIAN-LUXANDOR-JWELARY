// PAGE: CollectionsPage  →  src/components/catalog/CollectionsPage.tsx
import type { Metadata } from 'next';
import CollectionsPage from '@/components/catalog/CollectionsPage';
import { getCollectionTitle } from '@/lib/catalog/collectionTitle';
import { collectionQuery } from '@/lib/api/categories';
import { collectionMetaDescription, withoutBrand } from '@/lib/seo/productSeo';
import { getServerProducts } from '@/lib/server/catalog';
import { isKnownCollection } from '@/lib/server/collections';
import { getSiteCollection } from '@/lib/server/siteContent';

export async function generateMetadata({ params }: PageProps<'/collections/[slug]'>): Promise<Metadata> {
  const slug = (await params).slug;
  if (!(await isKnownCollection(slug))) return { title: 'Page Not Found' };
  const products = await getServerProducts(JSON.stringify(collectionQuery(slug)));
  const collection = await getSiteCollection(slug); // made in Admin → Collections (else the menu's title)
  const title = withoutBrand(collection?.seoTitle ?? '') || collection?.name || getCollectionTitle(slug);
  const description = collection?.metaDescription || collection?.description || collectionMetaDescription(title, products ?? []);
  return {
    title,
    description,
    ...(products?.length === 0 ? { robots: { index: false, follow: true } } : {}), // empty: not for Google yet
    alternates: { canonical: `/collections/${slug}` },
    ...(collection?.imageUrl ? { openGraph: { title, description, images: [{ url: collection.imageUrl, alt: collection.name }] } } : {}),
  };
}

// Address: /collections/gifts, /collections/engagement-rings … (menu collections and Admin → Collections)
export default async function Page({ params }: PageProps<'/collections/[slug]'>) {
  const { slug } = await params;
  return <CollectionsPage slug={slug} />;
}
