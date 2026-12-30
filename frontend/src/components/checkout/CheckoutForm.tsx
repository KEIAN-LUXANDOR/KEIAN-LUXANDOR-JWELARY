'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { TextField } from '@/components/ui/FormField';
import { useCart } from '@/components/cart/useCart';
import { useRegion } from '@/components/providers/RegionContext';
import { useAuth } from '@/components/auth/useAuth';
import type { Customer } from '@/lib/types/auth';
import useAddresses from '@/components/account/useAddresses';
import AddressFields from '@/components/account/AddressFields';
import type { Address, AddressInput } from '@/lib/types/account';
import { EMPTY_ADDRESS, formatAddress, tidyAddress } from '@/lib/validators/account';
import PaymentMethodSelector from '@/components/payments/PaymentMethodSelector';
import type { CheckoutErrors, CheckoutValues } from '@/lib/types/checkout';
import { isCheckoutValid, validateCheckout } from '@/lib/validators/checkout';
import { placeOrder } from '@/lib/api/checkout';
import CheckoutSummary from './CheckoutSummary';
import Icon from '@/components/ui/Icon';
import './checkout.css';

const toInput = (a: Address): AddressInput =>
  tidyAddress({ firstName: a.firstName, lastName: a.lastName, line1: a.line1, line2: a.line2, city: a.city, state: a.state, zip: a.zip, country: a.country, phone: a.phone });

/** Errors without the ones of fields the customer has just changed. */
const withoutChanged = (errors: CheckoutErrors['address'], before: AddressInput, after: AddressInput): CheckoutErrors['address'] =>
  Object.fromEntries(Object.entries(errors).filter(([k]) => before[k as keyof AddressInput] === after[k as keyof AddressInput]));

const initialValues = (customer: Customer | null, saved: Address | null, country: string): CheckoutValues => {
  const address = saved
    ? toInput(saved)
    : { ...EMPTY_ADDRESS, country, firstName: customer?.firstName ?? '', lastName: customer?.lastName ?? '', phone: customer?.phone ?? '' };
  return { email: customer?.email ?? '', address, paymentMethod: 'card', acceptTerms: false };
};

function CheckoutFormInner({ customer, savedAddress, addresses, onPlaced }: { customer: Customer | null; savedAddress: Address | null; addresses: Address[]; onPlaced: () => void }) {
  const { cart, cartTotal, clearCart, refreshCart } = useCart();
  const router = useRouter();
  const { country } = useRegion(); // chosen in the header
  const [values, setValues] = useState<CheckoutValues>(() => initialValues(customer, savedAddress, country));
  const [errors, setErrors] = useState<CheckoutErrors>({ address: {} });
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [addressId, setAddressId] = useState(savedAddress?.id ?? '');
  const form = useRef<HTMLFormElement>(null);
  const [missed, setMissed] = useState(0); // counts failed tries, to jump to the first mistake
  const blocked = cart.some((i) => i.unavailable);

  // After "Place Order" with mistakes: go to the first one.
  useEffect(() => {
    if (!missed) return;
    const first = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: 'center' });
  }, [missed]);

  const setAddress = (address: AddressInput) => {
    setValues((v) => ({ ...v, address }));
    setErrors((e) => ({ ...e, address: withoutChanged(e.address, values.address, address) }));
  };
  const chooseAddress = (id: string) => {
    setAddressId(id);
    const chosen = addresses.find((a) => a.id === id);
    setValues((v) => ({ ...v, address: chosen ? toInput(chosen) : { ...EMPTY_ADDRESS, country } }));
    setErrors((e) => ({ ...e, address: {} }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateCheckout(values);
    setErrors(errs);
    setFormError(null);
    if (!isCheckoutValid(errs)) {
      setMissed((n) => n + 1);
      return;
    }
    setBusy(true);
    try {
      const order = await placeOrder({ ...values, address: tidyAddress(values.address) }, cart, customer?.id ?? null);
      onPlaced();
      clearCart();
      router.push(`/order-confirmation?order=${encodeURIComponent(order.id)}`);
    } catch (err) {
      // The server explains what's wrong (e.g. "Only 1 of … left"), so show its words.
      setFormError(err instanceof Error && err.message ? err.message : 'We couldn’t place your order. Please try again.');
      setBusy(false);
      await refreshCart(); // marks a piece that has left the website
    }
  };

  return (
    <div className="checkout">
      <form ref={form} className="checkout__form" onSubmit={onSubmit} noValidate>
        <section className="k-card checkout__step">
          <div className="checkout__step-head">
            <h2>
              <span className="checkout__n">1</span> Contact
            </h2>
            {!customer && (
              <Link href="/login?next=/checkout" className="checkout__signin">
                Have an account? Sign in
              </Link>
            )}
          </div>
          <div className="form-grid">
            <TextField id="co-email" label="Email" type="email" autoComplete="email" full value={values.email} error={errors.email} onChange={(e) => {
              setValues({ ...values, email: e.target.value });
              setErrors((x) => ({ ...x, email: undefined }));
            }} />
          </div>
        </section>

        <section className="k-card checkout__step">
          <h2>
            <span className="checkout__n">2</span> Shipping address
          </h2>
          {addresses.length > 0 && (
            <div className="field">
              <label htmlFor="co-saved">Ship to</label>
              <select id="co-saved" className="input" value={addressId} onChange={(e) => chooseAddress(e.target.value)}>
                {addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.firstName} {a.lastName}, {formatAddress(a)}
                  </option>
                ))}
                <option value="">Use a new address</option>
              </select>
            </div>
          )}
          <div className="form-grid">
            <AddressFields key={addressId} idPrefix="co" values={values.address} errors={errors.address} onChange={setAddress} />
          </div>
        </section>

        <section className="k-card checkout__step">
          <h2>
            <span className="checkout__n">3</span> Payment
          </h2>
          <PaymentMethodSelector value={values.paymentMethod} onChange={(paymentMethod) => setValues({ ...values, paymentMethod })} />
        </section>

        <label className="check checkout__terms">
          <input
            type="checkbox"
            checked={values.acceptTerms}
            aria-invalid={Boolean(errors.acceptTerms)}
            aria-describedby={errors.acceptTerms ? 'co-terms-error' : undefined}
            onChange={(e) => {
              setValues({ ...values, acceptTerms: e.target.checked });
              setErrors((x) => ({ ...x, acceptTerms: undefined }));
            }}
          />
          <span>
            I agree to the <Link href="/terms">terms of sale</Link> and <Link href="/privacy-policy">privacy policy</Link>.
          </span>
        </label>
        {errors.acceptTerms && <p className="field-error" id="co-terms-error">{errors.acceptTerms}</p>}

        {(formError || blocked) && (
          <div className="form-alert" role="alert">
            <p>{formError ?? 'A piece in your bag is no longer available. Please remove it to continue.'}</p>
            <Link href="/cart" className="link-underline">Go to your bag</Link>
          </div>
        )}

        <button className="btn btn--block" type="submit" disabled={busy || blocked}>
          {!busy && <Icon name="lock" size={16} />}
          {busy ? 'Placing order…' : 'Place Order'}
        </button>
        <ul className="k-trust checkout__trust">
          <li>
            Encrypted checkout
          </li>
          <li>
            Insured delivery
          </li>
          <li>
            15-day returns
          </li>
        </ul>
      </form>

      <CheckoutSummary items={cart} subtotal={cartTotal} country={values.address.country} />
    </div>
  );
}

/** Contact, shipping, payment and order summary. Pre-fills details for signed-in customers. */
export default function CheckoutForm() {
  const { cart, ready: cartReady } = useCart();
  const { customer, ready: authReady } = useAuth();
  const { addresses, defaultAddress, ready: addressesReady } = useAddresses(customer?.id ?? null);
  const [placed, setPlaced] = useState(false);

  const { ready: regionReady } = useRegion();
  const ready = regionReady && cartReady && authReady && (!customer || addressesReady);
  if (!ready || placed) return <section className="section container" aria-busy="true" />;

  if (cart.length === 0) {
    return (
      <section className="container checkout-empty">
        <div className="k-card checkout-empty__card">
          <h2>Your bag is empty</h2>
          <Link href="/shop" className="btn">
            Explore the Collection
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container checkout-wrap">
      <CheckoutFormInner key={customer?.id ?? 'guest'} customer={customer} savedAddress={defaultAddress} addresses={addresses} onPlaced={() => setPlaced(true)} />
    </section>
  );
}
