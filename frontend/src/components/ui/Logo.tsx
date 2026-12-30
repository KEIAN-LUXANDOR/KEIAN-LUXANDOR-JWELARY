'use client';

import { SITE } from '@/config/site';
import { useSiteImages } from '@/components/providers/SiteImagesContext';

// The black logo (vector: sharp at any size), or the one uploaded in Admin → Pages → Header / Footer.
// Over the home banner the header turns it white (Header.css).
export default function Logo({ place = 'header_logo' }: { place?: 'header_logo' | 'footer_logo' }) {
  const own = useSiteImages()[place];
  // eslint-disable-next-line @next/next/no-img-element
  return own ? <img className="logo-img" src={own} alt={SITE.name} /> : <img className="logo-img" src="/icons/keian-logo-black.svg" alt={SITE.name} width="742" height="203" />;
}
