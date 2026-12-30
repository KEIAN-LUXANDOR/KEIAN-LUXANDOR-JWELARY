'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import IconField from '@/components/ui/IconField';
import Icon from '@/components/ui/Icon';
import { isEmail } from '@/lib/validators/common';
import { forgotPassword } from '@/lib/api/auth';
import AuthLayout from './AuthLayout';

/** /forgot-password — asks for the email and sends a reset link (valid 30 minutes). */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError('Enter a valid email');
    setError(null);
    setBusy(true);
    try {
      await forgotPassword(email);
      setSentTo(email.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t send the link. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <AuthLayout title="Check your inbox">
        <div className="auth-done">
          <span className="auth-done__icon">
            <Icon name="mail" size={26} />
          </span>
          <p>
            If an account exists for <strong>{sentTo}</strong>, we’ve sent a link to choose a new password. The link is valid for 30 minutes.
          </p>
          <p className="muted">Didn’t get it? Check your spam folder, or try again in a few minutes.</p>
          <Link href="/login" className="btn btn--block">
            Back to Sign In
          </Link>
          <button type="button" className="auth-form__text-btn" onClick={() => setSentTo(null)}>
            Use a different email
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Forgot password?" text="Enter the email you use for your account and we’ll send you a link to choose a new password.">
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <IconField id="forgot-email" label="Email address" icon="mail" type="email" autoComplete="email" placeholder="Enter your registered email" value={email} error={error ?? undefined} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn btn--block field--full" type="submit" disabled={busy}>
          {busy ? 'Sending…' : 'Send Reset Link'}
        </button>
        <Link href="/login" className="auth-form__back">
          ← Back to sign in
        </Link>
      </form>
    </AuthLayout>
  );
}
