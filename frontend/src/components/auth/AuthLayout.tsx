import type { ReactNode } from 'react';
import '@/components/ui/shared.css';
import './auth.css';

/** Sign in, create account and password help: one centred form. */
export default function AuthLayout({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <div className="k-premium">
      <section className="auth-portal">
        <div className="auth-portal__inner">
          <div className="k-card auth-card">
            <h1 className="auth-card__title">{title}</h1>
            {text && <p className="auth-card__text">{text}</p>}
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}
