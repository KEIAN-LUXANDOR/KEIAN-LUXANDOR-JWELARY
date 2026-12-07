import type { ReactNode } from 'react';
import PageHero from '@/components/common/PageHero';
import AccountNav from '@/components/auth/AccountNav';
import RequireAuth from '@/components/auth/RequireAuth';
import './account.css';

/** Frame for signed-in account pages: title, side navigation, login guard. */
export default function AccountShell({ title, parent, children }: { title: string; parent?: { label: string; to: string }; children: ReactNode }) {
  const crumbs = [{ label: 'My Account', to: '/account' }, ...(parent ? [parent] : []), { label: title }];
  return (
    <>
      <PageHero title={title} crumbs={title === 'My Account' ? [{ label: 'My Account' }] : crumbs} />
      <RequireAuth>
        <section className="section container account">
          <AccountNav />
          <div>{children}</div>
        </section>
      </RequireAuth>
    </>
  );
}
