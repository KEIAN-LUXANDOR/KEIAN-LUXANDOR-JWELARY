'use client';

import useFetch from '@/lib/hooks/useFetch';
import { getProduct } from '@/lib/api/products';
import type { Product } from '@/lib/types/product';

/** One product by its web address or id. With `initial` (loaded on the server) nothing is fetched again. */
export default function useProductDetails(id: string, initial?: Product) {
  const { data, loading, error } = useFetch(() => getProduct(id), id, initial);
  const notFound = !loading && ((error && error.message === 'not-found') || (!error && !data));
  return { product: data, loading, error: notFound ? null : error, notFound: Boolean(notFound) };
}
