// "Order now, ships by Wed, Jan 13": the last day of the making time in config/company.ts, counted in business days.
import { MAKING_DAYS_MAX } from '@/config/company';

/** Days the studio or US carriers do not work, every year (month-day). */
const HOLIDAYS = new Set(['01-01', '01-26', '07-04', '08-15', '10-02', '12-25']);

export function shipBy(today: Date, businessDays = MAKING_DAYS_MAX): Date {
  const d = new Date(today);
  for (let left = businessDays; left > 0; ) {
    d.setDate(d.getDate() + 1);
    const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (d.getDay() !== 0 && d.getDay() !== 6 && !HOLIDAYS.has(key)) left -= 1;
  }
  return d;
}

export const shipByText = (today: Date, language = 'en-US'): string => shipBy(today).toLocaleDateString(language, { weekday: 'short', month: 'short', day: 'numeric' });
