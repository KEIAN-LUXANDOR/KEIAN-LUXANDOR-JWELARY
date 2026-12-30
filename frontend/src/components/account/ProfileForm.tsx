'use client';

import { useState, type FormEvent } from 'react';
import { TextField } from '@/components/ui/FormField';
import { useUI } from '@/components/providers/UIProvider';
import { useAuth } from '@/components/auth/useAuth';
import type { Customer } from '@/lib/types/auth';
import { hasErrors, type FormErrors } from '@/lib/validators/common';
import { updateProfile } from '@/lib/api/account';
import type { ProfileInput } from '@/lib/types/account';
import { validateProfile } from '@/lib/validators/account';
import './account.css';

function ProfileFormInner({ customer }: { customer: Customer }) {
  const { updateCustomer } = useAuth();
  const { showToast } = useUI();
  const [values, setValues] = useState<ProfileInput>({ firstName: customer.firstName, lastName: customer.lastName, phone: customer.phone ?? '' });
  const [errors, setErrors] = useState<FormErrors<ProfileInput>>({});
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateProfile(values);
    setErrors(errs);
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      updateCustomer(await updateProfile(customer, values));
      showToast('Profile updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Profile not saved. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form-grid account-form" onSubmit={onSubmit} noValidate>
      <TextField id="pf-first" label="First Name" autoComplete="given-name" value={values.firstName} error={errors.firstName} onChange={(e) => setValues({ ...values, firstName: e.target.value })} />
      <TextField id="pf-last" label="Last Name" autoComplete="family-name" value={values.lastName} error={errors.lastName} onChange={(e) => setValues({ ...values, lastName: e.target.value })} />
      <TextField id="pf-email" label="Email" type="email" value={customer.email} readOnly full />
      <TextField id="pf-phone" label="Phone" type="tel" autoComplete="tel" full value={values.phone} error={errors.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} />
      <div className="form-actions field--full">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

/** Name and phone for the signed-in customer. */
export default function ProfileForm() {
  const { customer } = useAuth();
  if (!customer) return null;
  return (
    <ProfileFormInner key={customer.id} customer={customer} />
  );
}
