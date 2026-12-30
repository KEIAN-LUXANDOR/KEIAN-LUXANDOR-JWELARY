'use client';

import { useState, type FormEvent } from 'react';
import PasswordField from '@/components/auth/PasswordField';
import { useAuth } from '@/components/auth/useAuth';
import { useUI } from '@/components/providers/UIProvider';
import { changePassword } from '@/lib/api/auth';
import { MIN_PASSWORD } from '@/lib/validators/auth';

/** Change password while signed in. Other devices are signed out; this one stays signed in. */
export default function ChangePasswordForm() {
  const { updateCustomer } = useAuth();
  const { showToast } = useUI();
  const [values, setValues] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!values.current) errs.current = 'Enter your current password';
    if (values.next.length < MIN_PASSWORD) errs.next = `Use at least ${MIN_PASSWORD} characters`;
    if (values.confirm !== values.next) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    setFormError(null);
    if (errs.current || errs.next || errs.confirm) return;
    setBusy(true);
    try {
      updateCustomer(await changePassword(values.current, values.next));
      setValues({ current: '', next: '', confirm: '' });
      showToast('Password changed');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Password not changed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form-grid account-form" onSubmit={onSubmit} noValidate>
      {formError && (
        <p className="form-alert" role="alert">
          {formError}
        </p>
      )}
      <PasswordField id="cp-current" label="Current Password" autoComplete="current-password" value={values.current} error={errors.current} onChange={(e) => setValues({ ...values, current: e.target.value })} />
      <PasswordField id="cp-new" label="New Password" autoComplete="new-password" hint={`At least ${MIN_PASSWORD} characters. You’ll stay signed in here; other devices are signed out.`} value={values.next} error={errors.next} onChange={(e) => setValues({ ...values, next: e.target.value })} />
      <PasswordField id="cp-confirm" label="Confirm New Password" autoComplete="new-password" value={values.confirm} error={errors.confirm} onChange={(e) => setValues({ ...values, confirm: e.target.value })} />
      <div className="form-actions field--full">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Change Password'}
        </button>
      </div>
    </form>
  );
}
