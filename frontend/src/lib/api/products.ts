// ─────────────────────────────────────────────────────────────
// Products from the Spring Boot backend.
//   GET /api/products            → every product
//   GET /api/products?tag=rings  → products in "rings" (category or tag)
//   GET /api/products/slug/{slug} → one product by its web address
//   GET /api/products/{id}       → one product by id (old /product/2 links)
// ─────────────────────────────────────────────────────────────
import { apiGet } from './client';
import type { ApiProduct, Product, ProductQuery } from '@/lib/types/product';
import { searchIn } from '@/lib/catalog/search';
import { normalizeProduct, type Rates } from '@/lib/catalog/normalizeProduct';
import { queryProducts } from '@/lib/catalog/productQuery';
import { getUsdToInr } from './exchangeRate';

// Today's rate (Admin → Pricing) as { INR: 96.2 }.
const currentRates = async (): Promise<Rates> => ({ INR: await getUsdToInr() });

const fetchProducts = async (tag?: string): Promise<Product[]> => {
  const [list, rates] = await Promise.all([apiGet<ApiProduct[]>(`/products${tag ? `?tag=${encodeURIComponent(tag)}` : ''}`), currentRates()]);
  return list.map((p) => normalizeProduct(p, rates));
};

/** All products, or the ones with a tag such as 'rings' or 'new-arrivals', optionally filtered by metal. */
export const getProducts = (query: ProductQuery = {}): Promise<Product[]> => queryProducts(fetchProducts, query);

/** One product by its web address ("18k-yellow-gold-diamond-ring-1-29-ct") or id ("2"). */
export async function getProduct(slugOrId: string): Promise<Product | null> {
  const path = /^\d+$/.test(slugOrId) ? `/products/${slugOrId}` : `/products/slug/${encodeURIComponent(slugOrId)}`;
  const [product, rates] = await Promise.all([apiGet<ApiProduct>(path), currentRates()]);
  return normalizeProduct(product, rates);
}

/**
 * Products by id with today's price, for the saved bag and wishlist. Products no longer on the website are left out;
 * throws when the server can't be reached, so callers keep what they have instead of losing pieces.
 */
export async function getProductsByIds(ids: string[]): Promise<Map<string, Product>> {
  const found = await Promise.all(
    [...new Set(ids)].map((id) =>
      getProduct(id).catch((e: unknown) => {
        if (e instanceof Error && e.message === 'not-found') return null;
        throw e;
      }),
    ),
  );
  return new Map(found.flatMap((p) => (p ? [[p.id, p] as const] : [])));
}

/** Other pieces from the same collection ("You May Also Like"). */
export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const items = await getProducts({ tag: product.collection });
  return items.filter((p) => p.id !== product.id).slice(0, limit);
}

// ── Search box ──
// Searches the real catalogue (loaded once per visit). When the backend can't be reached it throws,
// and the search box says so: it never shows pieces we don't sell.
let searchIndex: Promise<Product[]> | undefined;

const loadSearchIndex = (): Promise<Product[]> =>
  (searchIndex ??= getProducts().catch((e: unknown) => {
    searchIndex = undefined; // try the backend again next time
    throw e;
  }));

/** Every product that matches, best match first. */
export async function searchProducts(text: string): Promise<Product[]> {
  return text.trim() ? searchIn(await loadSearchIndex(), text) : [];
}
