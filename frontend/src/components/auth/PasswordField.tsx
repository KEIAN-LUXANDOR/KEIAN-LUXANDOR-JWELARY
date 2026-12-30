'use client';

import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import Icon from '@/components/ui/Icon';

/** Password input: lock icon on the left, eye button (show / hide) on the right, optional link beside the label. */
export default function PasswordField({
  id,
  label,
  error,
  hint,
  aside,
  ...input
}: { id: string; label: string; error?: string; hint?: string; aside?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false);
  const describedBy = [error ? `${id}-error` : '', hint && !error ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field field--full">
      <div className="label-row">
        <label htmlFor={id}>{label}</label>
        {aside}
      </div>
      <div className="icon-input icon-input--action">
        <Icon name="lock" size={17} />
        <input id={id} className="input" type={shown ? 'text' : 'password'} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...input} />
        <button type="button" className="icon-input__action" onClick={() => setShown((s) => !s)} aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown} aria-controls={id}>
          <Icon name={shown ? 'eyeOff' : 'eye'} size={18} />
        </button>
      </div>
      {hint && !error && (
        <span className="field-hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span className="field-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
