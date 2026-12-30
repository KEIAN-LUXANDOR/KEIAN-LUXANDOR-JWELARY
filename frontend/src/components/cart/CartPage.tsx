import PageHeadPremium from '@/components/ui/PageHeadPremium';
import { ShippingText } from '@/components/providers/ShippingContext';
import CartView from './CartView';
import './cart.css';

// Shopping bag.
export default function CartPage() {
  return (
    <div className="k-premium">
      <PageHeadPremium title="Shopping Bag" text={<ShippingText kind="headline" />} step="bag" />
      <CartView />
    </div>
  );
}
