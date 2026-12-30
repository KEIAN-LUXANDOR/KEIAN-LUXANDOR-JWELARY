import type { Order } from '@/lib/types/order';
import './orders.css';

const STEPS = [
  { key: 'placed', label: 'Order placed' },
  { key: 'Processing', label: 'In preparation' },
  { key: 'Shipped', label: 'Shipped' },
  { key: 'Delivered', label: 'Delivered' },
] as const;

const reached = (status: Order['status']) =>
  ({ 'Awaiting Payment': 0, Processing: 1, Shipped: 2, Delivered: 3, Cancelled: -1, Refunded: -1 })[status] ?? 0;

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** Placed → In preparation → Shipped → Delivered, with the date each step happened (from the order's history). */
export default function OrderTracker({ order, compact = false }: { order: Order; compact?: boolean }) {
  const step = reached(order.status);
  if (step < 0) {
    return <p className="order-tracker__closed">This order was {order.status.toLowerCase()}.</p>;
  }
  const dateOf = (key: string) => (key === 'placed' ? order.createdAt : order.timeline?.find((e) => e.status === key)?.at);
  return (
    <ol className={`order-tracker ${compact ? 'order-tracker--compact' : ''}`} aria-label="Order progress">
      {STEPS.map((s, i) => {
        const at = dateOf(s.key);
        const state = i < step ? 'done' : i === step ? 'current' : 'todo';
        return (
          <li key={s.key} className={`order-tracker__step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="order-tracker__dot" aria-hidden="true" />
            <span className="order-tracker__label">{s.label}</span>
            {!compact && <span className="order-tracker__date">{at && i <= step ? shortDate(at) : '\u00a0'}</span>}
          </li>
        );
      })}
    </ol>
  );
}
