import type { ReactNode } from 'react';
import '@/components/ui/shared.css';

type Step = 'bag' | 'details' | 'confirmation';
const STEPS: { key: Step; label: string }[] = [
  { key: 'bag', label: 'Bag' },
  { key: 'details', label: 'Details' },
  { key: 'confirmation', label: 'Confirmation' },
];

/** Top of bag / checkout / confirmation: title, and the 1-2-3 steps. */
export default function PageHeadPremium({ title, text, step }: { title: string; text?: ReactNode; step?: Step }) {
  const current = STEPS.findIndex((s) => s.key === step);
  return (
    <header className="k-page-head">
      <h1 className="k-page-head__title">{title}</h1>
      {text && <p className="k-page-head__text">{text}</p>}
      {step && <ol className="k-steps" aria-label="Checkout steps">
        {STEPS.map((s, i) => (
          <li key={s.key} className={i < current ? 'is-done' : i === current ? 'is-current' : ''} aria-current={i === current ? 'step' : undefined}>
            <span className="k-steps__n">{i < current ? '✓' : i + 1}</span>
            {s.label}
          </li>
        ))}
      </ol>}
    </header>
  );
}
