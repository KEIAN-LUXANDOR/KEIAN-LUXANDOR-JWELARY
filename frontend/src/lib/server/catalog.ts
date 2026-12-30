// ─────────────────────────────────────────────────────────────
// Products loaded ON THE SERVER, so the page Google (and every visitor) receives already
// contains the product name, price, description and photos.
// Talks to the backend directly (BACKEND_URL). Lists are kept for 60 seconds, or until something
// is saved in the admin (see cacheTag.ts); one product's page always asks the backend. Server-only: don't import from 'use client' files.
// If the backend can't be reached, these return null and the page loads the products in the browser instead.
// ─────────────────────────────────────────────────────────────
import { cache } from 'react';
import type { ApiProduct, Product, ProductQuery } from '@/lib/types/product';
import { normalizeProduct, type Rates } from '@/lib/catalog/normalizeProduct';
import { queryProducts } from '@/lib/catalog/productQuery';
import { DEFAULT_USD_TO_INR, isValidRate } from '@/lib/pricing/exchangeRate';
import { BACKEND_TAG } from './cacheTag';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';
const REVALIDATE_SECONDS = 60;

class NotFound extends Error {}

/** `fresh`: always ask the backend. Next.js never replaces a kept answer by a 404, so the page of a removed product would stay. */
async function backendGet<T>(path: string, fresh = false): Promise<T> {
  const res = await fetch(`${BACKEND_URL}/api${path}`, fresh ? { cache: 'no-store' } : { next: { revalidate: REVALIDATE_SECONDS, tags: [BACKEND_TAG] } });
  if (res.status === 404) throw new NotFound(path);
  if (!res.ok) throw new Error(`Backend ${res.status} for ${path}`);
  return (await res.json()) as T;
}

/** Today's rate from Admin → Pricing, as { INR: 96 }. */
const rates = cache(async (): Promise<Rates> => {
  try {
    const s = await backendGet<{ usdToInr?: number }>('/settings/public');
    const rate = Number(s?.usdToInr);
    return { INR: isValidRate(rate) ? rate : DEFAULT_USD_TO_INR };
  } catch {
    return { INR: DEFAULT_USD_TO_INR };
  }
});

const loadList = async (tag?: string): Promise<Product[]> => {
  const [list, r] = await Promise.all([backendGet<ApiProduct[]>(`/products${tag ? `?tag=${encodeURIComponent(tag)}` : ''}`), rates()]);
  return list.map((p) => normalizeProduct(p, r));
};

/** One product, or 'not-found', or null when the backend can't be reached. */
export type ServerProduct = Product | 'not-found' | null;

/** One product by its web address ("18k-…-1-29-ct") or old id ("2"). Shared by the page and its metadata. */
export const getServerProduct = cache(async (slugOrId: string): Promise<ServerProduct> => {
  const path = /^\d+$/.test(slugOrId) ? `/products/${slugOrId}` : `/products/slug/${encodeURIComponent(slugOrId)}`;
  try {
    const [p, r] = await Promise.all([backendGet<ApiProduct>(path, true), rates()]);
    return normalizeProduct(p, r);
  } catch (e) {
    return e instanceof NotFound ? 'not-found' : null;
  }
});

/** A listing page's products (same rules as the browser), or null when the backend can't be reached. */
export const getServerProducts = cache(async (queryKey: string): Promise<Product[] | null> => {
  try {
    return await queryProducts(loadList, JSON.parse(queryKey) as ProductQuery);
  } catch {
    return null;
  }
});

/** Every product, for the sitemap. Empty when the backend can't be reached. */
export async function getAllServerProducts(): Promise<Product[]> {
  return (await getServerProducts('{}')) ?? [];
}
