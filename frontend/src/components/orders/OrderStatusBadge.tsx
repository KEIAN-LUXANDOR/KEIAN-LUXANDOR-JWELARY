import type { OrderStatus } from '@/lib/types/order';
import './orders.css';

const LABEL: Record<OrderStatus, string> = {
  'Awaiting Payment': 'Awaiting payment',
  Processing: 'In preparation',
  Shipped: 'Shipped',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
  Refunded: 'Refunded',
};

/** Small status pill: gold for waiting, sage green for on its way, outlined for closed. */
export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const tone = status === 'Awaiting Payment' ? 'wait' : status === 'Cancelled' || status === 'Refunded' ? 'closed' : status === 'Delivered' ? 'done' : 'active';
  return <span className={`order-status order-status--${tone}`}>{LABEL[status] ?? status}</span>;
}
