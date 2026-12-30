'use client';

import Link from 'next/link';
import { formatPrice } from '@/lib/formatPrice';
import { formatAddress } from '@/lib/validators/account';
import { PAYMENT_METHODS } from '@/lib/api/payments';
import Icon from '@/components/ui/Icon';
import PageHeadPremium from '@/components/ui/PageHeadPremium';
import { SITE } from '@/config/site';
import { useOrder } from './useOrders';
import OrderItems from './OrderItems';
import './orders.css';

export default function OrderConfirmation({ orderId }: { orderId: string | null }) {
  const { order, loading } = useOrder(orderId);

  if (loading) return <section className="section container" aria-busy="true" />;

  if (!order) {
    return (
      <>
        <PageHeadPremium title="Order Not Found" />
        <section className="container confirm confirm--missing">
          <p className="title-text">We couldn’t find that order.</p>
          <p className="muted">
            Signed in when you ordered? You will find it in <Link href="/account/orders" className="k-link">My Orders</Link>. Or write to us at{' '}
            <a href={`mailto:${SITE.email}`} className="k-link">{SITE.email}</a>.
          </p>
          <Link href="/" className="btn">
            Back to Home
          </Link>
        </section>
      </>
    );
  }

  const method = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod);

  return (
    <>
    <PageHeadPremium title="Order Received" step="confirmation" />
    <section className="container confirm">
      <div className="k-card confirm__head">
        <span className="confirm__check">
          <Icon name="check" size={26} />
        </span>
        <p className="muted">Order #{order.id}</p>
        <h2>Thank you for your order</h2>
        <p className="muted">
          Please keep your order number. We will use <strong>{order.email}</strong> if we need to reach you.
          {order.status === 'Awaiting Payment' && ' We start making your order once payment is received.'}
        </p>
      </div>

      <div className="confirm__grid">
        <div className="k-card confirm__items">
          <h3 className="confirm__title">Items</h3>
          <OrderItems items={order.items} />
          <dl className="confirm__totals">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
            <dt>Shipping</dt>
            <dd>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</dd>
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </dl>
        </div>
        <aside className="confirm__aside">
          <h3 className="confirm__title">Shipping to</h3>
          <p>
            {order.shippingAddress.firstName} {order.shippingAddress.lastName}
          </p>
          <p className="muted">{formatAddress(order.shippingAddress)}</p>
          <h3 className="confirm__title">Payment</h3>
          <p>{method?.label ?? order.paymentMethod}</p>
          <p className="muted"><span>Status:</span> <span>{order.status}</span></p>
          <Link href="/" className="btn btn--outline btn--block">
            Continue Shopping
          </Link>
        </aside>
      </div>
    </section>
    </>
  );
}
