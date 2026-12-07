import AccountShell from '@/components/account/AccountShell';
import OrderList from '@/components/orders/OrderList';

export default function MyOrdersPage() {
  return (
    <AccountShell title="My Orders">
      <OrderList />
    </AccountShell>
  );
}
