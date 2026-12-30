'use client';

import PageHero from '@/components/common/PageHero';
import ProductListing from '@/components/product/ProductListing';
import useProducts from '@/components/product/useProducts';
import type { Product, ProductQuery } from '@/lib/types/product';
import type { Crumb } from '@/lib/types/common';
import type { MetalCategoryId } from '@/lib/types/catalog';
import MetalCategoryNav from './MetalCategoryNav';
import './categories.css';

interface CollectionPageProps {
  title: string;
  description?: string;
  crumbs: Crumb[];
  /** Which products to load from the backend. */
  query: ProductQuery;
  /** Set on the four metal pages: shows the metal switcher and hides the metal filter. */
  metal?: MetalCategoryId;
  /** Products already loaded on the server (see CollectionPage.tsx). */
  initialProducts?: Product[];
}

/** The browser part of a listing page: filters, sorting, wishlist buttons. */
export default function CollectionPageClient({ title, description, crumbs, query, metal, initialProducts }: CollectionPageProps) {
  const { products, loading, error } = useProducts(query, initialProducts);
  return (
    <>
      <PageHero title={title} text={description} crumbs={crumbs} small />
      {metal && <MetalCategoryNav active={metal} />}
      <ProductListing key={JSON.stringify(query)} products={products} loading={loading} error={error} showMetalFilter={!metal} />
    </>
  );
}
