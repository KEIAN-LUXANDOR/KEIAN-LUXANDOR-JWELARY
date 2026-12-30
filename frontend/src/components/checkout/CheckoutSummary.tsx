import { formatPrice } from '@/lib/formatPrice';
import { useShippingRules } from '@/components/providers/ShippingContext';
import { shippingFor } from '@/lib/shop/shipping';
import OrderItems from '@/components/orders/OrderItems';
import type { CartItem } from '@/lib/types/cart';
import { MADE_TO_ORDER_SHORT } from '@/config/company';

export default function CheckoutSummary({ items, subtotal, country }: { items: CartItem[]; subtotal: number; country: string }) {
  const shipping = shippingFor(useShippingRules(), country, subtotal);
  return (
    <aside className="k-card checkout__summary">
      <h2>Order summary</h2>
      <OrderItems items={items.filter((i) => !i.unavailable)} />
      <dl>
        <dt>Subtotal</dt>
        <dd>{formatPrice(subtotal)}</dd>
        <dt>Shipping</dt>
        <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
        <dt>Tax</dt>
        <dd>Calculated by your payment provider</dd>
      </dl>
      <p className="checkout__total">
        <span>Total</span>
        <span>{formatPrice(subtotal + shipping)}</span>
      </p>
      <p className="muted checkout__note">{MADE_TO_ORDER_SHORT}</p>
    </aside>
  );
}
