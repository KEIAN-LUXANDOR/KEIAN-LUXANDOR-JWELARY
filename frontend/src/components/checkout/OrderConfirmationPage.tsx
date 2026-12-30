import OrderConfirmation from '@/components/orders/OrderConfirmation';

/** orderId comes from ?order=… in the address. */
export default function OrderConfirmationPage({ orderId }: { orderId: string | null }) {
  return (
    <div className="k-premium">
      <OrderConfirmation orderId={orderId} />
    </div>
  );
}
