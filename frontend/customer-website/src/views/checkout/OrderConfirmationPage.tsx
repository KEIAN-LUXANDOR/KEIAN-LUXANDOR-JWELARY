import PageHero from '@/components/common/PageHero';
import OrderConfirmation from '@/components/orders/OrderConfirmation';

/** orderId comes from ?order=… in the address. */
export default function OrderConfirmationPage({ orderId }: { orderId: string | null }) {
  return (
    <>
      <PageHero title="Order Confirmed" crumbs={[{ label: 'Order Confirmation' }]} />
      <OrderConfirmation orderId={orderId} />
    </>
  );
}
