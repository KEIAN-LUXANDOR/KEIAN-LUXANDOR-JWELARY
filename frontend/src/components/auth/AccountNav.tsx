'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { useAuth } from './useAuth';

const LINKS: { href: string; label: string; icon: 'user' | 'bag' | 'pin' | 'heart' }[] = [
  { href: '/account', label: 'Overview', icon: 'user' },
  { href: '/account/orders', label: 'My Orders', icon: 'bag' },
  { href: '/account/addresses', label: 'Addresses', icon: 'pin' },
  { href: '/wishlist', label: 'Wishlist', icon: 'heart' },
];

/** Side menu on account pages, with Sign Out at the bottom. */
export default function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [leaving, setLeaving] = useState(false);
  // "My Orders" stays highlighted on /account/orders/KL-10001 too.
  const isActive = (href: string) => pathname === href || (href !== '/account' && pathname.startsWith(`${href}/`));
  return (
    <nav className="account-nav" aria-label="Account">
      <ul>
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={isActive(l.href) ? 'is-active' : ''} aria-current={pathname === l.href ? 'page' : undefined}>
              <Icon name={l.icon} size={18} />
              <span>{l.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <button
        className="account-nav__signout"
        disabled={leaving}
        onClick={async () => {
          setLeaving(true);
          try {
            await logout();
          } finally {
            router.push('/');
          }
        }}
      >
        {leaving ? 'Signing out…' : 'Sign Out'}
      </button>
    </nav>
  );
}
