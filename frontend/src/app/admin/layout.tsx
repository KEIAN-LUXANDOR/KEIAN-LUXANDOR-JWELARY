import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import AppProviders from '@/components/admin/providers/AppProviders';
import '@/app/fonts.css';
import '@/app/tokens.css';
import './admin.css';

export const metadata: Metadata = {
  title: { default: 'Keian Luxandor Admin', template: '%s | Keian Luxandor Admin' },
  description: 'Keian Luxandor store administration.',
  icons: { icon: '/icons/keian-logo.png' },
  robots: { index: false, follow: false }, // keep the admin panel out of Google
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
