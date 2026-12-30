import PageHeadPremium from '@/components/ui/PageHeadPremium';
import CheckoutForm from './CheckoutForm';

// Place an order.
export default function CheckoutPage() {
  return (
    <div className="k-premium">
      <PageHeadPremium title="Checkout" text="Your details are sent securely." step="details" />
      <CheckoutForm />
    </div>
  );
}
