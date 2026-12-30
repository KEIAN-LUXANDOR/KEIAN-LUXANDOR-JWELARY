import AccountShell from '@/components/account/AccountShell';
import OrderDetails from './OrderDetails';

// Shown at: /account/orders/[id] — one order: items, totals, delivery address, payment, status.
export default function OrderDetailsPage({ id }: { id: string }) {
  return (
    <AccountShell title="Order Details" parent={{ label: 'My Orders', to: '/account/orders' }}>
      <OrderDetails key={id} orderId={id} />
    </AccountShell>
  );
}
