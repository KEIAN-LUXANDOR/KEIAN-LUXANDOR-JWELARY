import PageHero from '@/components/common/PageHero';
import CheckoutForm from '@/components/checkout/CheckoutForm';

// Place an order.
export default function CheckoutPage() {
  return (
    <>
      <PageHero title="Checkout" crumbs={[{ label: 'Bag', to: '/cart' }, { label: 'Checkout' }]} />
      <CheckoutForm />
    </>
  );
}
