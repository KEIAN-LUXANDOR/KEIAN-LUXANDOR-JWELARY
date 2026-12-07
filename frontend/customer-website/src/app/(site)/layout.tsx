import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import AppProviders from '@/lib/providers/AppProviders';
import SiteShell from '@/components/layout/SiteShell';
import './globals.css';
import '@/components/common/content.css';

const DESCRIPTION = 'Keian Luxandor fine jewelry — engagement rings, wedding bands, everyday diamonds and gifts, finished by hand.';

export const metadata: Metadata = {
  // Live site address, used to build full links for share previews.
  // Set NEXT_PUBLIC_SITE_URL if the site lives somewhere else.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://keianluxandor.com'),
  title: {
    default: 'Keian Luxandor | Fine Jewelry, Engagement & Wedding Rings',
    template: '%s | Keian Luxandor',
  },
  description: DESCRIPTION,
  icons: { icon: { url: '/icons/keian-logo.png', type: 'image/png' } },
  // Picture and text shown when the site is shared (WhatsApp, Instagram, Facebook, iMessage…)
  openGraph: {
    type: 'website',
    siteName: 'Keian Luxandor',
    title: 'Keian Luxandor | Fine Jewelry, Engagement & Wedding Rings',
    description: DESCRIPTION,
    locale: 'en_US',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Keian Luxandor lab-grown diamond jewelry' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og-image.jpg'] },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

// The outer frame of every page: fonts, shared state, header and footer.
export default function RootLayout({ children }: { children: ReactNode }) {
  // (The home banner photo is loaded first automatically, because the
  // banner <img> in Hero has fetchPriority="high".)
  // Main fonts load early (they are stored in public/fonts).
  preload('/fonts/jost-latin-300-normal.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });
  preload('/fonts/jost-latin-400-normal.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });
  preload('/fonts/ibarra-real-nova-latin-400-normal.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AppProviders>
          <SiteShell>{children}</SiteShell>
        </AppProviders>
      </body>
    </html>
  );
}
