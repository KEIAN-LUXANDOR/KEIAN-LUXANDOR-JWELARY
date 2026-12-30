import type { InputHTMLAttributes, ReactNode } from 'react';
import Icon from './Icon';
import type { IconName } from '@/lib/types/common';

/** Label (with an optional link on the right) + input with an icon on the left. Used on premium pages. */
export default function IconField({
  id,
  label,
  icon,
  error,
  hint,
  aside,
  full = true,
  ...input
}: { id: string; label: string; icon: IconName; error?: string; hint?: string; aside?: ReactNode; full?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  const describedBy = [error ? `${id}-error` : '', hint && !error ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field ${full ? 'field--full' : ''}`}>
      <div className="label-row">
        <label htmlFor={id}>{label}</label>
        {aside}
      </div>
      <div className="icon-input">
        <Icon name={icon} size={17} />
        <input id={id} className="input" aria-invalid={Boolean(error)} aria-describedby={describedBy} {...input} />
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
