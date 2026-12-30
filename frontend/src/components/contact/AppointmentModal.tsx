'use client';

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { useUI } from '@/components/providers/UIProvider';
import Modal from '@/components/ui/Modal';
import { sendAppointment } from '@/lib/api/forms';
import { hasErrors, isBlank, isEmail, isPhone, type FormErrors } from '@/lib/validators/common';
import HiddenCheck from './HiddenCheck';
import './AppointmentModal.css';

const MEETINGS = ['Video call', 'Phone call'];
const TIMES = ['Morning', 'Afternoon', 'Evening'];
const EMPTY = { firstName: '', lastName: '', email: '', phone: '', meetingType: MEETINGS[0], preferredDate: '', preferredTime: TIMES[0], comments: '', website: '' };
type Values = typeof EMPTY;
type FieldName = keyof Values;

/** A day in the customer's own calendar as 2026-12-24 (what a date field uses). */
const dayFromNow = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const validate = (v: Values): FormErrors<Values> => {
  const e: FormErrors<Values> = {};
  if (isBlank(v.firstName)) e.firstName = 'Required';
  if (isBlank(v.lastName)) e.lastName = 'Required';
  if (!isEmail(v.email)) e.email = 'Enter a valid email';
  if (v.phone && !isPhone(v.phone)) e.phone = 'Enter a valid phone number';
  else if (v.meetingType === 'Phone call' && isBlank(v.phone)) e.phone = 'Required for a phone call';
  if (v.preferredDate && (v.preferredDate < dayFromNow(0) || v.preferredDate > dayFromNow(364))) e.preferredDate = 'Choose a day in the coming year';
  return e;
};

/** "Book an Appointment": saved in Admin → Inbox; staff confirm the time with the customer. */
export default function AppointmentModal() {
  const { overlay, close } = useUI();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FormErrors<Values>>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');

  const handleClose = () => {
    close();
    window.setTimeout(() => {
      setSent(false);
      setErrors({});
      setFailed('');
    }, 300);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setFailed('');
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      await sendAppointment({ ...values, preferredDate: values.preferredDate || null, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? '' });
      setSent(true);
      setValues(EMPTY);
    } catch (err) {
      setFailed(err instanceof Error ? err.message : 'We couldn’t send your request. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const wrap = (name: FieldName, label: string, control: ReactNode, full = false) => (
    <div className={`field ${full ? 'field--full' : ''}`}>
      <label htmlFor={`appt-${name}`}>{label}</label>
      {control}
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );
  const props = (name: FieldName) => ({ id: `appt-${name}`, name, className: 'input', value: values[name], onChange, 'aria-invalid': Boolean(errors[name]) });
  const select = (name: FieldName, options: string[]) => (
    <select {...props(name)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );

  return (
    <Modal isOpen={overlay === 'appointment'} onClose={handleClose} title="Book an Appointment">
      {sent ? (
        <div className="appt__done" role="status">
          <p className="title-text">Thank you.</p>
          <p className="muted">We’ve received your request. A jewelry specialist will contact you to confirm the time.</p>
          <button className="btn" onClick={handleClose}>
            Close
          </button>
        </div>
      ) : (
        <form className="appt__form" onSubmit={onSubmit} noValidate>
          <p className="appt__intro muted">Book a video or phone call. We can help with sizes, stones and gifts.</p>
          {wrap('firstName', 'First Name', <input {...props('firstName')} autoComplete="given-name" maxLength={80} />)}
          {wrap('lastName', 'Last Name', <input {...props('lastName')} autoComplete="family-name" maxLength={80} />)}
          {wrap('email', 'Email', <input {...props('email')} type="email" autoComplete="email" maxLength={254} />)}
          {wrap('phone', values.meetingType === 'Phone call' ? 'Phone' : 'Phone (optional)', <input {...props('phone')} type="tel" autoComplete="tel" maxLength={40} />)}
          {wrap('meetingType', 'How', select('meetingType', MEETINGS))}
          {wrap('preferredTime', 'Preferred Time', select('preferredTime', TIMES))}
          {wrap('preferredDate', 'Preferred Date (optional)', <input {...props('preferredDate')} type="date" min={dayFromNow(0)} max={dayFromNow(364)} />, true)}
          {wrap('comments', 'What are you looking for? (optional)', <textarea {...props('comments')} maxLength={4000} />, true)}
          <HiddenCheck id="appt-website" value={values.website} onChange={(website) => setValues((v) => ({ ...v, website }))} />
          {failed && (
            <p className="field-error field--full" role="alert">
              {failed}
            </p>
          )}
          <button type="submit" className="btn btn--block appt__submit" disabled={busy}>
            {busy ? 'Sending…' : 'Request Appointment'}
          </button>
        </form>
      )}
    </Modal>
  );
}
