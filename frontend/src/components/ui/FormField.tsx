import type { InputHTMLAttributes, ReactNode } from 'react';

interface BaseProps {
  id: string;
  label: string;
  error?: string;
  full?: boolean;
}

const Wrapper = ({ id, label, error, full, children }: BaseProps & { children: ReactNode }) => (
  <div className={`field ${full ? 'field--full' : ''}`}>
    <label htmlFor={id}>{label}</label>
    {children}
    {error && (
      <span className="field-error" id={`${id}-error`}>
        {error}
      </span>
    )}
  </div>
);

/** Label + input + error message. */
export function TextField({ id, label, error, full, ...input }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Wrapper id={id} label={label} error={error} full={full}>
      <input id={id} className="input" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...input} />
    </Wrapper>
  );
}

