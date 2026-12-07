import PageHero from '@/components/common/PageHero';
import CartView from '@/components/cart/CartView';

// Shopping cart.
export default function CartPage() {
  return (
    <>
      <PageHero title="Shopping Bag" crumbs={[{ label: 'Bag' }]} />
      <CartView />
    </>
  );
}
