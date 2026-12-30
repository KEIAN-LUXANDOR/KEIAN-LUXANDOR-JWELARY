'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth/useAuth';
import { formatAddress } from '@/lib/validators/account';
import { PAYMENT_METHODS } from '@/lib/api/payments';
import { formatPrice } from '@/lib/formatPrice';
import { useOrder } from './useOrders';
import OrderItems from './OrderItems';
import OrderStatusBadge from './OrderStatusBadge';
import OrderTracker from './OrderTracker';
import './orders.css';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
const formatTime = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** One order of the signed-in customer (My Account → My Orders → an order). */
export default function OrderDetails({ orderId }: { orderId: string }) {
  const { customer } = useAuth();
  const { order, loading } = useOrder(orderId);

  if (loading) return <div className="account-stack" aria-busy="true" />;

  // Customers may only see their own orders (the backend checks this too).
  const mine = order && customer && (order.customerId === customer.id || order.email.toLowerCase() === customer.email.toLowerCase());
  if (!order || !mine) {
    return (
      <div className="account-card account-empty">
        <h2>We couldn’t find that order</h2>
        <Link href="/account/orders" className="btn btn--outline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const method = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod);
  const history = [...(order.timeline ?? [])].reverse();

  return (
    <div className="account-stack">
      <section className="account-card order-hero">
        <div className="order-hero__top">
          <div>
            <p className="order-card__label">Order #{order.id}</p>
            <h2 className="order-hero__title">Placed on {formatDate(order.createdAt)}</h2>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
        <OrderTracker order={order} />
        {order.status === 'Awaiting Payment' && (
          <p className="order-hero__note">We’ve received your order. Our team will contact you about payment before your piece is prepared.</p>
        )}
        {order.trackingNumber && (
          <p className="order-hero__note">
            Tracking number: <strong>{order.trackingNumber}</strong>
          </p>
        )}
      </section>

      <div className="order-detail-grid">
        <section className="account-card">
          <header className="account-card__head">
            <h2>Items</h2>
          </header>
          <OrderItems items={order.items} />
          <dl className="confirm__totals">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
            <dt>Shipping</dt>
            <dd>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</dd>
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </dl>
        </section>
        <aside className="account-card order-detail-aside">
          <h3 className="order-detail-aside__title">Delivery address</h3>
          <p>
            {order.shippingAddress.firstName} {order.shippingAddress.lastName}
          </p>
          <p className="muted">{formatAddress(order.shippingAddress)}</p>
          <h3 className="order-detail-aside__title">Payment</h3>
          <p>{method?.label ?? order.paymentMethod}</p>
          {history.length > 0 && (
            <>
              <h3 className="order-detail-aside__title">History</h3>
              <ul className="order-history">
                {history.map((e, i) => (
                  <li key={`${e.at}-${i}`}>
                    <span>{e.note || e.status}</span>
                    <span className="muted">{formatTime(e.at)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="order-detail-aside__help muted">
            Questions about this order? <Link href="/contact" className="k-link">Contact our specialists</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
