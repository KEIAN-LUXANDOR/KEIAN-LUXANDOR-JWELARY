// Text and structured data that search engines read for a product page.
import type { Product } from '@/lib/types/product';
import { productHref } from '@/lib/catalog/product';
import { SITE } from '@/config/site';
import { formatPrice } from '@/lib/formatPrice';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://keianluxandor.com').replace(/\/$/, '');

/** "Gold Ring | Keian Luxandor" → "Gold Ring" (the page layout adds the brand itself). */
export const withoutBrand = (title: string): string => title.replace(/\s*[|–—-]\s*keian luxandor\s*$/i, '').trim();

const absolute = (url: string): string => (/^https?:\/\//.test(url) ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`);

/** The admin's meta description, else the product's own short text, else one made from its details. ≤ 160 characters. */
export function productMetaDescription(p: Product): string {
  const text =
    p.metaDescription ||
    p.shortDescription ||
    p.description ||
    `${p.name} in ${p.metal}. Lab-grown diamond fine jewelry by ${SITE.name}, with insured shipping and 15-day returns.`;
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, '')}…` : text;
}

/** For collections without their own text in the admin, e.g. "Gifts for Her by Keian Luxandor: 53 lab-grown diamond pieces in solid gold, from $409. …" */
export function collectionMetaDescription(title: string, products: Product[]): string {
  const from = products.length ? `, from ${formatPrice(Math.min(...products.map((p) => p.price)))}` : '';
  const count = products.length > 1 ? `${products.length} lab-grown diamond pieces` : 'Lab-grown diamond pieces';
  return `${title} by ${SITE.name}: ${count} in solid gold${from}. Made to order, with insured shipping and 15-day returns.`;
}

// Pieces are made to order, so every live product can be ordered.
const AVAILABILITY = 'https://schema.org/InStock';

/** schema.org Product: lets Google show price and availability in results and Shopping. */
export function productJsonLd(p: Product) {
  const url = `${SITE_URL}${productHref(p)}`;
  const images = [p.image, ...(p.media ?? []).filter((m) => m.type === 'image').map((m) => m.src)].filter(Boolean) as string[];
  const prices = (p.options?.length ? p.options : [{ price: p.price }]).map((v) => v.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const money = (n: number) => n.toFixed(2);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.sku || undefined,
    description: productMetaDescription(p),
    url,
    image: images.length ? [...new Set(images)].map(absolute) : undefined,
    brand: { '@type': 'Brand', name: SITE.name },
    category: p.type || undefined,
    offers:
      low === high
        ? {
            '@type': 'Offer',
            url,
            priceCurrency: SITE.currency,
            price: money(low),
            availability: AVAILABILITY,
            itemCondition: 'https://schema.org/NewCondition',
          }
        : {
            '@type': 'AggregateOffer',
            url,
            priceCurrency: SITE.currency,
            lowPrice: money(low),
            highPrice: money(high),
            offerCount: prices.length,
            availability: AVAILABILITY,
          },
  };
}
