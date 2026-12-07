'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './useAuth';

const LINKS = [
  { href: '/account', label: 'My Account' },
  { href: '/account/orders', label: 'My Orders' },
  { href: '/account/addresses', label: 'Addresses' },
  { href: '/wishlist', label: 'Wishlist' },
];

/** Side navigation shown on account pages. */
export default function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  // "My Orders" stays highlighted on /account/orders/123 too.
  const isActive = (href: string) => pathname === href || (href !== '/account' && pathname.startsWith(`${href}/`));
  return (
    <nav className="account-nav" aria-label="Account">
      <ul>
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={isActive(l.href) ? 'is-active' : ''} aria-current={pathname === l.href ? 'page' : undefined}>
              {l.label}
            </Link>
          </li>
        ))}
        <li>
          <button
            onClick={async () => {
              await logout();
              router.push('/');
            }}
          >
            Sign Out
          </button>
        </li>
      </ul>
    </nav>
  );
}
