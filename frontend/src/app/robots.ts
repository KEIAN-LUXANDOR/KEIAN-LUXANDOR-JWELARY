import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo/productSeo';

// /robots.txt — which pages search engines may visit. Private pages (bag, checkout, account, admin) are left out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/account', '/cart', '/checkout', '/order-confirmation', '/login', '/register', '/forgot-password', '/reset-password', '/search', '/wishlist'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
