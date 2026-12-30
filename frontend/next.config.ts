import path from 'node:path';
import type { NextConfig } from 'next';

// Where the Spring Boot backend runs. Change it with the BACKEND_URL setting
// (for example in a .env.local file) when the backend moves to a server.
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

// ── Launch reminder ──────────────────────────────────────────
// When the site is built or started for real (npm run build / npm start), print a warning
// for every launch setting that is still on its development value. See LAUNCH-CHECKLIST.md.
if (process.env.NODE_ENV === 'production') {
  const problems: string[] = [];
  if (process.env.NEXT_PUBLIC_CUSTOMER_API !== 'true')
    problems.push('NEXT_PUBLIC_CUSTOMER_API is not "true": customer sign-in, orders and payments use demo data saved in the browser.');
  if (!process.env.BACKEND_URL || /localhost|127\.0\.0\.1/.test(BACKEND_URL))
    problems.push(`BACKEND_URL is ${BACKEND_URL}: set it to the live Spring Boot server.`);
  if (!process.env.NEXT_PUBLIC_SITE_URL)
    problems.push('NEXT_PUBLIC_SITE_URL is not set: share previews will use https://keianluxandor.com.');
  if (problems.length) {
    const line = '!'.repeat(78);
    console.warn(`\n${line}\n  NOT READY TO LAUNCH — fix these first (details in LAUNCH-CHECKLIST.md):\n\n${problems.map((p) => `  • ${p}`).join('\n')}\n${line}\n`);
  }
}

const nextConfig: NextConfig = {
  // Hides the round "N" of Next.js at the bottom left (it only shows with npm run dev; errors still show).
  devIndicators: false,

  // This folder (frontend) is the project. Without this, Next.js can get
  // confused by other package-lock.json files in the folders above it.
  turbopack: {
    root: path.join(__dirname),
  },

  async rewrites() {
    return [
      // Every request that starts with /api is sent to the Spring Boot backend, EXCEPT /api/admin/… and /api/account/…:
      // those go to the Next.js routes in src/app/api/admin/ and src/app/api/account/ that add the sign-in token from the cookie.
      // (Without this exception the rewrite wins over those routes and the backend answers 401.)
      { source: '/api/:path((?!(?:admin|account)(?:/|$)).*)', destination: `${BACKEND_URL}/api/:path` },
      // Photos and videos uploaded in the admin (kept by the backend).
      { source: '/media/:file', destination: `${BACKEND_URL}/media/:file` },
      // Product photos now live in public/images. The backend's sample data still uses
      // the old addresses (/ring.webp …), so those keep working too.
      { source: '/:file((?:ring|earring|bracelet|pendant|necklace)(?:-400)?\\.webp)', destination: '/images/:file' },
    ];
  },

  // Old addresses → new pages, so existing links and bookmarks keep working.
  async redirects() {
    return [
      // The admin panel opens on its dashboard (it asks you to sign in first).
      { source: '/admin', destination: '/admin/dashboard', permanent: false },
      { source: '/admin/home-page', destination: '/admin/pages/home', permanent: false },
      // No stores yet (23 Dec 2026): old links go to the contact page. Remove this when a store page exists again.
      { source: '/store-locator', destination: '/contact', permanent: false },
      // Pages renamed to the addresses in README → "Pages".
      { source: '/about-us', destination: '/about', permanent: true },
      { source: '/contact-us', destination: '/contact', permanent: true },
      { source: '/profile', destination: '/account', permanent: true },
      { source: '/orders', destination: '/account/orders', permanent: true },
      { source: '/addresses', destination: '/account/addresses', permanent: true },
      { source: '/collections/rings', destination: '/rings', permanent: true },
      { source: '/collections/earrings', destination: '/earrings', permanent: true },
      { source: '/collections/necklaces', destination: '/necklaces', permanent: true },
      { source: '/collections/bracelets', destination: '/bracelets', permanent: true },
      { source: '/collections/pendants', destination: '/pendants', permanent: true },
      { source: '/collections/yellow-gold', destination: '/diamond-gold', permanent: true },
      { source: '/collections/sterling-silver', destination: '/diamond-silver', permanent: true },
      { source: '/collections/rose-gold', destination: '/diamond-rose', permanent: true },
      { source: '/collections/white-gold', destination: '/diamond-white', permanent: true },
    ];
  },
};

export default nextConfig;
