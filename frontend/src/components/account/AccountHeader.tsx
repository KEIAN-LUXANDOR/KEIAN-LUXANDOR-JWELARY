'use client';

import { useAuth } from '@/components/auth/useAuth';

/** Top of every account page: "Welcome, Anne". */
export default function AccountHeader({ title }: { title: string }) {
  const { customer } = useAuth();
  const overview = title === 'My Account';
  return (
    <header className="account-hero">
      <div className="container account-hero__inner">
        <h1 className="account-hero__title">
          {overview ? (
            <>
              {customer?.firstName ? 'Welcome,' : 'Welcome'} <em translate="no">{customer?.firstName}</em>
            </>
          ) : (
            title
          )}
        </h1>
        {customer && <p className="account-hero__email">{customer.email}</p>}
      </div>
    </header>
  );
}
