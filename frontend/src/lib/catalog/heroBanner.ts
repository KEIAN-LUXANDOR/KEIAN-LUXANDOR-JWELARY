// The home page's main banner (hero), managed in Admin → Banners. Loaded on the server: lib/server/siteContent.ts.
export interface HeroBanner {
  title: string;
  subtitle: string;
  text?: string;
  image: string;
  mobileImage?: string;
  layout?: 'wide' | 'full';
  ctaLabel: string;
  ctaLink: string;
}

