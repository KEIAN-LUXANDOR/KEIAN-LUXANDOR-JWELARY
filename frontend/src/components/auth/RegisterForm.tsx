'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import IconField from '@/components/ui/IconField';
import { hasErrors, type FormErrors } from '@/lib/validators/common';
import { useAuth } from './useAuth';
import type { RegisterInput } from '@/lib/types/auth';
import { MIN_PASSWORD, safeNext, validateRegister } from '@/lib/validators/auth';
import PasswordField from './PasswordField';

type Values = RegisterInput & { confirm: string };

export default function RegisterForm({ next }: { next?: string }) {
  const { register } = useAuth();
  const router = useRouter();
  const [values, setValues] = useState<Values>({ firstName: '', lastName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<FormErrors<Values>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (name: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) => setValues({ ...values, [name]: e.target.value });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateRegister(values);
    setErrors(errs);
    setFormError(null);
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      const { confirm: _confirm, ...input } = values;
      void _confirm;
      await register(input);
      router.push(safeNext(next));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
      setBusy(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      {formError && (
        <p className="form-alert" role="alert">
          {formError}
        </p>
      )}
      <IconField id="reg-first" label="First name" icon="user" full={false} autoComplete="given-name" placeholder="First name" value={values.firstName} error={errors.firstName} onChange={set('firstName')} />
      <IconField id="reg-last" label="Last name" icon="user" full={false} autoComplete="family-name" placeholder="Last name" value={values.lastName} error={errors.lastName} onChange={set('lastName')} />
      <IconField id="reg-email" label="Email address" icon="mail" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} error={errors.email} onChange={set('email')} />
      <PasswordField id="reg-password" label="Password" autoComplete="new-password" placeholder={`At least ${MIN_PASSWORD} characters`} value={values.password} error={errors.password} onChange={set('password')} />
      <PasswordField id="reg-confirm" label="Confirm password" autoComplete="new-password" placeholder="Type it again" value={values.confirm} error={errors.confirm} onChange={set('confirm')} />
      <button className="btn btn--block field--full" type="submit" disabled={busy}>
        {busy ? 'Creating account…' : 'Create Account'}
      </button>
      <p className="auth-form__legal">
        By creating an account you agree to our <Link href="/terms">terms</Link> and <Link href="/privacy-policy">privacy policy</Link>.
      </p>
      <p className="auth-form__switch">
        Already have an account?
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : '/login'}>Sign in</Link>
      </p>
    </form>
  );
}
