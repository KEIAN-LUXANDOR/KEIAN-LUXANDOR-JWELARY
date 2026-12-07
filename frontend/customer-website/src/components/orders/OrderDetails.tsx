'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth/useAuth';
import { formatAddress } from '@/components/account/profileValidation';
import { PAYMENT_METHODS } from '@/components/payments/paymentService';
import { formatPrice } from '@/lib/utils/formatPrice';
import { useOrder } from './useOrders';
import OrderItems from './OrderItems';
import './orders.css';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

/** One order of the signed-in customer (My Account → My Orders → an order). */
export default function OrderDetails({ orderId }: { orderId: string }) {
  const { customer } = useAuth();
  const { order, loading } = useOrder(orderId);

  if (loading) return <div className="account-panel" aria-busy="true" />;

  // Customers may only see their own orders (the backend must check this too).
  const mine = order && customer && (order.customerId === customer.id || order.email.toLowerCase() === customer.email.toLowerCase());
  if (!order || !mine) {
    return (
      <div className="account-panel empty-state">
        <p className="serif">We couldn’t find that order.</p>
        <Link href="/account/orders" className="btn btn--outline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const method = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod);

  return (
    <div className="account-panel order-details">
      <div className="order-card__head">
        <div>
          <p className="eyebrow muted">Order</p>
          <p className="serif order-card__id">#{order.id}</p>
        </div>
        <div>
          <p className="eyebrow muted">Placed</p>
          <p>{formatDate(order.createdAt)}</p>
        </div>
        <span className="order-card__status">{order.status}</span>
      </div>

      <div className="confirm__grid">
        <div>
          <h3 className="confirm__title">Items</h3>
          <OrderItems items={order.items} />
          <dl className="confirm__totals">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
            <dt>Shipping</dt>
            <dd>{order.shipping === 0 ? 'Complimentary' : formatPrice(order.shipping)}</dd>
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
          <p className="muted">Status: {order.status}</p>
          <Link href="/account/orders" className="btn btn--outline btn--block">
            Back to My Orders
          </Link>
        </aside>
      </div>
    </div>
  );
}
