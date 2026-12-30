'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth/useAuth';
import { useCustomerOrders } from '@/components/orders/useOrders';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';
import Icon from '@/components/ui/Icon';
import { formatPrice } from '@/lib/formatPrice';
import { formatAddress } from '@/lib/validators/account';
import useAddresses from './useAddresses';
import ProfileForm from './ProfileForm';
import ChangePasswordForm from './ChangePasswordForm';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

/** /account — latest order, default address, personal details and password. */
export default function AccountOverview() {
  const { customer } = useAuth();
  const { orders, loading } = useCustomerOrders(customer?.id ?? null, customer?.email ?? null);
  const { addresses, ready } = useAddresses(customer?.id ?? null);
  const latest = orders[0];
  const home = addresses.find((a) => a.isDefault) ?? addresses[0];

  return (
    <div className="account-stack">
      <div className="account-tiles">
        <section className="account-tile account-tile--feature">
          <p className="account-tile__label">Latest order</p>
          {loading ? (
            <p className="muted">Loading…</p>
          ) : latest ? (
            <>
              <p className="account-tile__value">#{latest.id}</p>
              <p className="muted">
                {formatDate(latest.createdAt)} · {formatPrice(latest.total)}
              </p>
              <OrderStatusBadge status={latest.status} />
              <Link href={`/account/orders/${encodeURIComponent(latest.id)}`} className="k-arrow account-tile__link">
                Track this order <Icon name="arrowRight" size={14} />
              </Link>
            </>
          ) : (
            <>
              <p className="account-tile__value">No orders yet</p>
              <p className="muted">Your orders will show here.</p>
              <Link href="/" className="k-arrow account-tile__link">
                Shop All Jewelry <Icon name="arrowRight" size={14} />
              </Link>
            </>
          )}
        </section>
        <section className="account-tile">
          <p className="account-tile__label">Orders</p>
          <p className="account-tile__number">{loading ? '–' : orders.length}</p>
          <Link href="/account/orders" className="k-arrow account-tile__link">
            View all <Icon name="arrowRight" size={14} />
          </Link>
        </section>
        <section className="account-tile">
          <p className="account-tile__label">Default address</p>
          {!ready ? (
            <p className="muted">Loading…</p>
          ) : home ? (
            <p className="account-tile__address">
              {home.firstName} {home.lastName}
              <br />
              <span className="muted">{formatAddress(home)}</span>
            </p>
          ) : (
            <p className="muted">No saved address yet.</p>
          )}
          <Link href="/account/addresses" className="k-arrow account-tile__link">
            {home ? 'Manage' : 'Add an address'} <Icon name="arrowRight" size={14} />
          </Link>
        </section>
      </div>

      <section className="account-card">
        <header className="account-card__head">
          <h2>Personal details</h2>
          <p className="muted">Your name and phone number for deliveries.</p>
        </header>
        <ProfileForm />
      </section>

      <section className="account-card">
        <header className="account-card__head">
          <h2>Password</h2>
          <p className="muted">Forgot it? Sign out and choose “Forgot your password?” on the sign-in page.</p>
        </header>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
