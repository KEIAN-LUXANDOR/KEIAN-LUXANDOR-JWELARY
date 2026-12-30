'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth/useAuth';
import Icon from '@/components/ui/Icon';
import Media from '@/components/ui/Media';
import { formatPrice } from '@/lib/formatPrice';
import { useCustomerOrders } from './useOrders';
import OrderStatusBadge from './OrderStatusBadge';
import OrderTracker from './OrderTracker';
import './orders.css';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

/** Order history for the signed-in customer. */
export default function OrderList() {
  const { customer } = useAuth();
  const { orders, loading } = useCustomerOrders(customer?.id ?? null, customer?.email ?? null);

  if (loading) return <div className="account-stack" aria-busy="true" />;

  if (orders.length === 0) {
    return (
      <div className="account-card account-empty">
        <span className="account-empty__icon">
          <Icon name="bag" size={26} />
        </span>
        <h2>No orders yet</h2>
        <p className="muted">After you order, you can follow it here.</p>
        <Link href="/" className="btn">
          Explore the Collection
        </Link>
      </div>
    );
  }

  return (
    <ul className="order-list">
      {orders.map((o) => {
        const pieces = o.items.reduce((n, i) => n + i.qty, 0);
        return (
          <li key={o.id} className="order-card">
            <div className="order-card__head">
              <div>
                <p className="order-card__label">Order</p>
                <p className="order-card__id">#{o.id}</p>
              </div>
              <div>
                <p className="order-card__label">Placed</p>
                <p>{formatDate(o.createdAt)}</p>
              </div>
              <div>
                <p className="order-card__label">Total</p>
                <p>{formatPrice(o.total)}</p>
              </div>
              <OrderStatusBadge status={o.status} />
            </div>
            <div className="order-card__body">
              <div className="order-card__thumbs">
                {o.items.slice(0, 4).map((i) => (
                  <span key={`${i.product.id}|${i.product.metal}|${i.size ?? ''}`} className="order-card__thumb" title={i.product.name}>
                    <Media src={i.product.image} tone={i.product.tone} label={i.product.name} />
                  </span>
                ))}
                <p className="order-card__summary">
                  {o.items[0]?.product.name}
                  {o.items.length > 1 && <span className="muted"> and {o.items.length - 1} more</span>}
                  <span className="muted"> · {pieces} {pieces === 1 ? 'piece' : 'pieces'}</span>
                </p>
              </div>
              <OrderTracker order={o} compact />
            </div>
            <Link href={`/account/orders/${encodeURIComponent(o.id)}`} className="k-arrow order-card__link">
              View order details <Icon name="arrowRight" size={14} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
