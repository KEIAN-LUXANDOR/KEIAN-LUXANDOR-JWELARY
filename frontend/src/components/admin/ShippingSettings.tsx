'use client';

import { useState, type FormEvent } from 'react';
import Button from '@/components/admin/buttons/Button';
import Loading from '@/components/admin/common/Loading';
import FormSection from '@/components/admin/forms/FormSection';
import { NumberField } from '@/components/admin/forms/Field';
import { useToast } from '@/components/admin/providers/ToastProvider';
import useAsync from '@/lib/admin/hooks/useAsync';
import { errorText } from '@/lib/api/admin/errorText';
import { getShipping, saveShipping } from '@/lib/api/admin/shipping';
import { shippingDetail, type ShippingRules } from '@/lib/shop/shipping';

type Values = Record<keyof ShippingRules, number | null>;
const FIELDS: { key: keyof ShippingRules; label: string; hint: string; max: number }[] = [
  { key: 'freeFromUsd', label: 'Free shipping from ($)', hint: 'Orders of this amount or more ship free. 0 = every order.', max: 100000 },
  { key: 'usUsd', label: 'United States ($)', hint: 'Charge below that amount', max: 1000 },
  { key: 'internationalUsd', label: 'Other countries ($)', hint: 'Charge below that amount', max: 1000 },
];
const problem = (v: number | null, max: number) => (v === null ? 'Enter an amount' : v < 0 || v > max ? `Between 0 and ${max}` : !Number.isInteger(v) ? 'Whole dollars only' : '');

function Form({ initial }: { initial: ShippingRules }) {
  const toast = useToast();
  const [v, setV] = useState<Values>(initial);
  const [busy, setBusy] = useState(false);
  const errors = Object.fromEntries(FIELDS.map((f) => [f.key, problem(v[f.key], f.max)]));
  const valid = FIELDS.every((f) => !errors[f.key]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    try {
      setV(await saveShipping(v as ShippingRules));
      toast('Shipping saved. The website shows it within a minute.');
    } catch (error) {
      toast(`Not saved: ${errorText(error)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <FormSection title="Shipping" description="Used in the bag, at checkout and in every shipping text on the website.">
        {FIELDS.map((f) => (
          <NumberField key={f.key} id={`ship-${f.key}`} label={f.label} hint={f.hint} min={0} step="1" value={v[f.key]} error={errors[f.key] || undefined} onValueChange={(x) => setV((old) => ({ ...old, [f.key]: x }))} />
        ))}
        {valid && (
          <p className="muted field--full">
            <strong>Customers will read:</strong> {shippingDetail(v as ShippingRules)}
          </p>
        )}
        <div className="form-actions field--full">
          <Button type="submit" loading={busy} disabled={!valid}>
            Save shipping
          </Button>
        </div>
      </FormSection>
    </form>
  );
}

/** Admin → Settings → Shipping. */
export default function ShippingSettings() {
  const { data, loading, error } = useAsync('shipping-settings', getShipping);
  if (loading) return <Loading />;
  if (error || !data) return <p className="field-error">Shipping could not be loaded: {error}</p>;
  return <Form initial={data} />;
}
