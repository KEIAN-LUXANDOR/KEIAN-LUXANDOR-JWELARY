import type { ReactNode } from 'react';
import Link from 'next/link';
import AccountNav from '@/components/auth/AccountNav';
import RequireAuth from '@/components/auth/RequireAuth';
import AccountHeader from './AccountHeader';
import '@/components/ui/shared.css';
import './account.css';

/** Frame for signed-in account pages: welcome band, side menu, sign-in guard. */
export default function AccountShell({ title, parent, children }: { title: string; parent?: { label: string; to: string }; children: ReactNode }) {
  return (
    <RequireAuth>
      <div className="k-premium">
        <AccountHeader title={title} />
        <section className="container account">
          <AccountNav />
          <div className="account__content">
            {parent && (
              <Link href={parent.to} className="account__back">
                ← {parent.label}
              </Link>
            )}
            {children}
          </div>
        </section>
      </div>
    </RequireAuth>
  );
}
