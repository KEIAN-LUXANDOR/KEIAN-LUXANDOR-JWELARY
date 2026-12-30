'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMainMenu } from '@/components/providers/SiteMenusContext';
import { useCart } from '@/components/cart/useCart';
import { useWishlist } from '@/components/wishlist/useWishlist';
import { useAuth } from '@/components/auth/useAuth';
import { useUI } from '@/components/providers/UIProvider';
import useEscapeKey from '@/lib/hooks/useEscapeKey';
import Icon from '@/components/ui/Icon';
import Logo from '@/components/ui/Logo';
import MegaMenu from './MegaMenu';
import RegionPicker from './RegionPicker';
import './Header.css';

export default function Header() {
  const menus = useMainMenu(); // from Admin → Menus
  const { cartCount } = useCart();
  const { wishlist } = useWishlist();
  const { customer } = useAuth();
  const { open } = useUI();
  const pathname = usePathname();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const hoverTimer = useRef<number | undefined>(undefined);

  const activeMenu = menus.find((m) => m.id === activeId) || null;
  const headerRef = useRef<HTMLElement>(null);

  // Home page: the header sits see-through on top of the hero photo
  // and turns white again once you scroll or open a menu.
  const isTransparent = pathname === '/' && !scrolled && !activeMenu;

  // Share the header's height so the hero can slide up underneath it.
  useEffect(() => {
    const el = headerRef.current;
    if (!el || !('ResizeObserver' in window)) return undefined;
    const ro = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--header-total', `${el.offsetHeight}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close mega menu on route change / Escape.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setActiveId(null);
  }
  useEscapeKey(() => setActiveId(null), Boolean(activeId));

  // Compact header shadow once the page scrolls.
  useEffect(() => {
    // Stay see-through over the hero until the page has really scrolled (not just the thin top bar).
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Small hover-intent delay so the menu doesn't flicker when the cursor
  // passes over the nav on its way somewhere else.
  const openWithIntent = (id: string) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setActiveId(id), activeId ? 0 : 120);
  };
  const closeWithIntent = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setActiveId(null), 150);
  };

  return (
    <header ref={headerRef} className={`header ${scrolled ? 'is-scrolled' : ''} ${activeMenu ? 'has-menu' : ''} ${isTransparent ? 'is-transparent' : ''}`}>
      <div className="header__top container">
        {/* Left: search field (desktop) / burger + search (mobile) */}
        <div className="header__left">
          <button className="header__icon-btn hide-desktop" onClick={() => open('menu')} aria-label="Open menu">
            <Icon name="menu" size={22} />
          </button>
          <button className="header__icon-btn hide-desktop" onClick={() => open('search')} aria-label="Search">
            <Icon name="search" />
          </button>
          <button className="header__search hide-mobile" onClick={() => open('search')}>
            <Icon name="search" size={18} />
            <span>Search jewelry</span>
          </button>
        </div>

        <Link href="/" className="header__logo" aria-label="Home">
          <Logo />
        </Link>

        {/* Right: actions */}
        <div className="header__right">
          <div className="hide-mobile"><RegionPicker /></div>
          <Link href={customer ? '/account' : '/login'} className="header__icon-btn hide-mobile" aria-label={customer ? 'My account' : 'Sign in'}>
            <Icon name="user" />
          </Link>
          <Link href="/wishlist" className="header__icon-btn" aria-label={`Wishlist, ${wishlist.length} items`}>
            <Icon name="heart" />
            {wishlist.length > 0 && <span className="header__badge">{wishlist.length}</span>}
          </Link>
          <Link href="/cart" className="header__icon-btn" aria-label={`Cart, ${cartCount} items`}>
            <Icon name="bag" />
            {cartCount > 0 && <span className="header__badge">{cartCount}</span>}
          </Link>
        </div>
      </div>

      {/* Desktop primary nav + mega menu */}
      <div className="header__nav-wrap hide-mobile" onMouseLeave={closeWithIntent} onMouseEnter={() => window.clearTimeout(hoverTimer.current)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(':hover')) setActiveId(null);
        }}>
        <nav className="header__nav" aria-label="Primary">
          <ul>
            {menus.map((menu) => (
              <li key={menu.id} onMouseEnter={() => openWithIntent(menu.id)}>
                <Link
                  href={menu.to}
                  className={`header__nav-link ${activeId === menu.id ? 'is-active' : ''}`}
                >
                  {menu.label}
                </Link>
                {/* Keyboard: this button appears with Tab and opens the menu; its links come next. */}
                <button type="button" className="header__nav-open" aria-expanded={activeId === menu.id} aria-label={`${menu.label} menu`} onClick={(e) => e.detail === 0 && setActiveId(activeId === menu.id ? null : menu.id)}>
                  <Icon name={activeId === menu.id ? 'chevronUp' : 'chevronDown'} size={14} />
                </button>
                {activeId === menu.id && <MegaMenu menu={menu} onNavigate={() => setActiveId(null)} />}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
