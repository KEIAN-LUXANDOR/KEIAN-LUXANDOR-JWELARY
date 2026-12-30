'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { resetPassword } from '@/lib/api/auth';
import { MIN_PASSWORD } from '@/lib/validators/auth';
import AuthLayout from './AuthLayout';
import PasswordField from './PasswordField';

/** /reset-password?token=… — the page the emailed link opens. */
export default function ResetPasswordPage({ token }: { token?: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!token) {
    return (
      <AuthLayout title="This link isn’t complete" text="Please open the link from your email again, or ask for a new one.">
        <Link href="/forgot-password" className="btn btn--block">
          Send a New Link
        </Link>
      </AuthLayout>
    );
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (password.length < MIN_PASSWORD) errs.password = `Use at least ${MIN_PASSWORD} characters`;
    if (confirm !== password) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    setFormError(null);
    if (errs.password || errs.confirm) return;
    setBusy(true);
    try {
      await resetPassword(token, password);
      router.push('/login?reset=1');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'We couldn’t change your password. Please try again.');
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Choose a new password" text="For your security, you’ll be signed out on every other device.">
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        {formError && (
          <p className="form-alert" role="alert">
            {formError}{' '}
            {formError.includes('expired') && (
              <Link href="/forgot-password" className="link-underline">
                Send a new link
              </Link>
            )}
          </p>
        )}
        <PasswordField id="reset-password" label="New password" autoComplete="new-password" placeholder="At least 8 characters" hint={`At least ${MIN_PASSWORD} characters`} value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} />
        <PasswordField id="reset-confirm" label="Confirm new password" autoComplete="new-password" placeholder="Type it again" value={confirm} error={errors.confirm} onChange={(e) => setConfirm(e.target.value)} />
        <button className="btn btn--block field--full" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save New Password'}
        </button>
      </form>
    </AuthLayout>
  );
}
