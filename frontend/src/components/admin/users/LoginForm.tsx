
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import Button from '@/components/admin/buttons/Button';
import { TextField } from '@/components/admin/forms/Field';
import { isBlank, isEmail } from '@/lib/validators/common';
import { useAuth } from '@/lib/admin/users/useAuth';

interface LoginFormProps {
  next: string | null;
}

/** Only allow redirects to pages inside the admin panel. */
const safeNext = (next: string | null) =>
  next && next.startsWith('/admin/') && !next.startsWith('//')
    ? next
    : '/admin/dashboard';

export default function LoginForm({ next }: LoginFormProps) {
  const { user, ready, login, error: sessionError } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) {
      router.replace(safeNext(next));
    }
  }, [ready, user, router, next]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors: typeof errors = {};

    if (!isEmail(email)) {
      validationErrors.email = 'Enter a valid email';
    }

    if (isBlank(password)) {
      validationErrors.password = 'Enter your password';
    }

    setErrors(validationErrors);

    if (validationErrors.email || validationErrors.password) {
      return;
    }

    setBusy(true);

    try {
      await login(email.trim(), password);
      router.replace(safeNext(next));
    } catch (err) {
      setErrors({
        form:
          err instanceof Error
            ? err.message
            : 'Unable to sign in. Please try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth-card__form" onSubmit={onSubmit} noValidate>
      {errors.form && (
        <p className="alert alert--error" role="alert">
          {errors.form}
        </p>
      )}

      {sessionError && !errors.form && (
        <p className="alert alert--error" role="alert">
          {sessionError}
        </p>
      )}

      <TextField
        id="email"
        label="Email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setErrors((current) => ({
            ...current,
            email: undefined,
            form: undefined,
          }));
        }}
        error={errors.email}
        full
      />

      <TextField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setErrors((current) => ({
            ...current,
            password: undefined,
            form: undefined,
          }));
        }}
        error={errors.password}
        full
      />

      <div className="auth-card__row">
        <Link href="/admin/forgot-password" className="link">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" block loading={busy} disabled={!ready || busy}>
        Sign in
      </Button>
    </form>
  );
}
