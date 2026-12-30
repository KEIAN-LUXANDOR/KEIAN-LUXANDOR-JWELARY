'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import IconField from '@/components/ui/IconField';
import { hasErrors, type FormErrors } from '@/lib/validators/common';
import { useAuth } from './useAuth';
import PasswordField from './PasswordField';
import type { LoginInput } from '@/lib/types/auth';
import { safeNext, validateLogin } from '@/lib/validators/auth';

export default function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const { login } = useAuth();
  const router = useRouter();
  const [values, setValues] = useState<LoginInput>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors<LoginInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateLogin(values);
    setErrors(errs);
    setFormError(null);
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      await login(values);
      router.push(safeNext(next));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Sign in failed. Please try again.');
      setBusy(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      {notice && !formError && (
        <p className="form-notice" role="status">
          {notice}
        </p>
      )}
      {formError && (
        <p className="form-alert" role="alert">
          {formError}
        </p>
      )}
      <IconField
        id="login-email"
        label="Email address"
        icon="mail"
        type="email"
        autoComplete="email"
        placeholder="Enter your registered email"
        value={values.email}
        error={errors.email}
        onChange={(e) => setValues({ ...values, email: e.target.value })}
      />
      <PasswordField
        id="login-password"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        aside={<Link href="/forgot-password">Forgot password?</Link>}
        value={values.password}
        error={errors.password}
        onChange={(e) => setValues({ ...values, password: e.target.value })}
      />
      <button className="btn btn--block field--full" type="submit" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign In'}
      </button>
      <p className="auth-form__switch">
        Don’t have an account?
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : '/register'}>Create account</Link>
      </p>
    </form>
  );
}
