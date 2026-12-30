'use client';

import useFetch from '@/lib/hooks/useFetch';
import type { Product, ProductQuery } from '@/lib/types/product';
import { getProducts } from '@/lib/api/products';

/** Loads a product list from the backend. Example: useProducts({ tag: 'rings' }). `initial` = already loaded on the server. */
export default function useProducts(query: ProductQuery, initial?: Product[]) {
  const { data, loading, error } = useFetch(() => getProducts(query), JSON.stringify(query), initial);
  return { products: data ?? [], loading, error };
}
