'use client';

import Link from 'next/link';
import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import MobileMenu from './MobileMenu';
import SearchOverlay from '@/components/search/SearchOverlay';
import { useUI } from '@/components/providers/UIProvider';
import AppointmentModal from '@/components/contact/AppointmentModal';
import ChatWidget from '@/components/contact/ChatWidget';
import { CHAT_ENABLED } from '@/config/site';

// App shell: shared header, footer and overlays around every page.
export default function StorefrontLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { toast, close } = useUI();

  // Scroll to top (or to #hash) and close overlays when the page changes.
  useEffect(() => {
    close();
    const hash = window.location.hash;
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, close]);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <AnnouncementBar />
      <Header />
      <main id="main">{children}</main>
      <Footer />

      {/* Global overlays */}
      <MobileMenu />
      <SearchOverlay />
      <AppointmentModal />
      {CHAT_ENABLED && <ChatWidget />}
      {toast && (
        <div className="toast" role="status">
          {toast.message}
          {toast.link && <Link href={toast.link.to} className="toast__link">{toast.link.label}</Link>}
        </div>
      )}
    </>
  );
}
