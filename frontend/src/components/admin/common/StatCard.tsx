import Icon, { type IconName } from './Icon';

interface StatCardProps {
  label: string;
  value: string;
  icon: IconName;
  /** Change vs the previous period, in percent. */
  change?: number | null;
  hint?: string;
  /** Extra line that is always shown, e.g. "$500 not paid yet". */
  note?: string;
}

/** One number on the dashboard: revenue, orders, customers … */
export default function StatCard({ label, value, icon, change, hint, note }: StatCardProps) {
  return (
    <div className="stat">
      <div className="stat__icon">
        <Icon name={icon} size={20} />
      </div>
      <div>
        <p className="stat__label">{label}</p>
        <p className="stat__value">{value}</p>
        {change != null && (
          <p className={`stat__change ${Math.abs(change) < 0.05 ? 'muted' : change > 0 ? 'is-up' : 'is-down'}`}>
            {Math.abs(change) < 0.05 ? 'No change' : `${change > 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(1)}%`} <span className="muted">{hint ?? 'vs previous 30 days'}</span>
          </p>
        )}
        {change == null && hint && <p className="stat__change muted">{hint}</p>}
        {note && <p className="stat__change muted">{note}</p>}
      </div>
    </div>
  );
}
