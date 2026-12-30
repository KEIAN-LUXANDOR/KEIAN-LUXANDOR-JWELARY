'use client';

import Link from 'next/link';
import Media from '@/components/ui/Media';
import Icon from '@/components/ui/Icon';
import { formatPrice } from '@/lib/formatPrice';
import { productHref } from '@/lib/catalog/product';
import { useShippingRules } from '@/components/providers/ShippingContext';
import { useRegion } from '@/components/providers/RegionContext';
import { missingForFree, shippingFor } from '@/lib/shop/shipping';
import { MADE_TO_ORDER_SHORT } from '@/config/company';
import { useCart } from './useCart';
import { itemKey, MAX_QTY } from '@/lib/shop/cart';

/** Bag contents with quantity controls and the order summary. */
export default function CartView() {
  const { cart, cartTotal, setQty, removeFromCart, ready } = useCart();
  const rules = useShippingRules();
  const { country, region } = useRegion();

  if (!ready) return <section className="container bag" aria-busy="true" />;

  if (cart.length === 0) {
    return (
      <section className="container bag bag--empty">
        <div className="k-card bag-empty">
          <h2>Your bag is empty</h2>
          <p className="muted">When you add a piece, you will see it here.</p>
          <Link href="/shop" className="btn">
            Shop All Jewelry
          </Link>
        </div>
      </section>
    );
  }

  // The bag doesn't know the address yet: show the charge for the chosen region; checkout uses the address.
  // (0 = every piece in the bag is unavailable, so there is nothing to ship.)
  const shipping = cartTotal ? shippingFor(rules, country, cartTotal) : 0;
  const abroad = cartTotal ? shippingFor(rules, 'other', cartTotal) : 0;
  const missing = cartTotal ? missingForFree(rules, country, cartTotal) : 0;
  const pieces = cart.reduce((n, i) => n + i.qty, 0);
  const blocked = cart.some((i) => i.unavailable);

  return (
    <section className="container bag">
      <div className="k-card bag__items">
        <div className="bag__items-head">
          <h2>Your selection</h2>
          <span className="muted">
            {pieces} {pieces === 1 ? 'piece' : 'pieces'}
          </span>
        </div>
        <ul>
          {cart.map((item, idx) => (
            <li key={itemKey(item)} className={`bag__item ${item.unavailable ? 'is-unavailable' : ''}`}>
              <Link href={productHref(item.product)} className="bag__thumb">
                <Media src={item.product.image} tone={item.product.tone} label={item.product.type} />
              </Link>
              <div className="bag__details">
                <Link href={productHref(item.product)} className="bag__name">
                  {item.product.name}
                </Link>
                <p className="muted">
                  {item.product.metal}
                  {item.size ? ` · Size ${item.size}` : ''}
                </p>
                {item.unavailable && <p className="field-error">No longer available. Please remove it to continue.</p>}
                {!item.unavailable && <div className="qty bag__qty">
                  <button onClick={() => setQty(idx, item.qty - 1)} aria-label="Decrease quantity">
                    <Icon name="minus" size={14} />
                  </button>
                  <span>{item.qty}</span>
                  <button onClick={() => setQty(idx, item.qty + 1)} disabled={item.qty >= MAX_QTY} aria-label="Increase quantity">
                    <Icon name="plus" size={14} />
                  </button>
                </div>}
              </div>
              <div className="bag__right">
                <p className="bag__price">{item.unavailable ? '—' : formatPrice(item.product.price * item.qty)}</p>
                <button className="bag__remove" onClick={() => removeFromCart(idx)}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="k-card bag__summary">
        <h2>Order summary</h2>
        <dl>
          <dt>Subtotal</dt>
          <dd>{formatPrice(cartTotal)}</dd>
          <dt>Shipping</dt>
          <dd>{!cartTotal ? '—' : shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
          <dt>Estimated tax</dt>
          <dd>Calculated at payment</dd>
        </dl>
        <p className="bag__total">
          <span>Total</span>
          <span>{formatPrice(cartTotal + shipping)}</span>
        </p>
        {missing > 0 && <p className="bag__ship-note">{`Add ${formatPrice(missing)} more for free shipping.`}</p>}
        {region === 'US' && abroad !== shipping && <p className="bag__ship-note">{`Shipping to other countries: ${abroad === 0 ? 'free' : formatPrice(abroad)}.`}</p>}
        <p className="bag__ship-note">{MADE_TO_ORDER_SHORT}</p>
        {blocked ? (
          <p className="form-alert" role="alert">Remove the piece that is no longer available to continue.</p>
        ) : (
          <Link href="/checkout" className="btn btn--block">
            Proceed to Checkout
          </Link>
        )}
        <ul className="bag__assurance">
          <li>
            Secure checkout
          </li>
          <li>
            Insured delivery
          </li>
          <li>
            15-day returns
          </li>
        </ul>
        <Link href="/shop" className="bag__continue">
          ← Continue shopping
        </Link>
      </aside>
    </section>
  );
}
