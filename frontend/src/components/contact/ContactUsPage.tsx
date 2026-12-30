'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import PageHero from '@/components/common/PageHero';
import Icon from '@/components/ui/Icon';
import { CHAT_ENABLED, SITE } from '@/config/site';
import { COMPANY } from '@/config/company';
import { sendContact } from '@/lib/api/forms';
import { isPhone } from '@/lib/validators/common';
import HiddenCheck from './HiddenCheck';
import { useUI } from '@/components/providers/UIProvider';

type Errors = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>;

const TOPICS = ['Product question', 'Order status', 'Warranty & repairs', 'Custom design', 'Other'];

// Shown at: /contact
export default function ContactUsPage() {
  const { open } = useUI();
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: TOPICS[0], message: '', website: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs: Errors = {};
    if (!form.name.trim()) errs.name = 'Required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (form.phone.trim() && !isPhone(form.phone)) errs.phone = 'Enter a valid phone number';
    if (form.message.trim().length < 10) errs.message = 'Please add a few more details';
    setErrors(errs);
    setFailed('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await sendContact(form); // saved in Admin → Inbox
      setSent(true);
    } catch (err) {
      setFailed(err instanceof Error ? err.message : 'We couldn’t send your message. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero title="Contact Us" text={COMPANY.hours} crumbs={[{ label: 'Contact Us' }]} />
      <section className="section container contact">
        <aside className="contact__ways">
          {SITE.phone && <a href={`tel:${SITE.phone.replace(/[^\d+]/g, '')}`} className="contact__way"><Icon name="phone" /><div><p className="eyebrow">Call</p><p>{SITE.phone}</p></div></a>}
          <a href={`mailto:${SITE.email}`} className="contact__way"><Icon name="mail" /><div><p className="eyebrow">Email</p><p>{SITE.email}</p></div></a>
          {CHAT_ENABLED && <button onClick={() => open('chat')} className="contact__way"><Icon name="chat" /><div><p className="eyebrow">Live Chat</p><p>Chat with an expert now</p></div></button>}
          <button onClick={() => open('appointment')} className="contact__way"><Icon name="calendar" /><div><p className="eyebrow">Appointment</p><p>By video or phone, in your US time zone</p></div></button>
        </aside>

        {sent ? (
          <div className="contact__done" role="status">
            <h2>Thank you</h2>
            <p className="muted">We’ve received your message and will reply within one business day.</p>
          </div>
        ) : (
          <form className="contact__form" onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="c-name">Full Name</label>
              <input id="c-name" name="name" className="input" autoComplete="name" maxLength={160} value={form.name} onChange={onChange} />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
            <div className="field">
              <label htmlFor="c-email">Email</label>
              <input id="c-email" name="email" type="email" className="input" autoComplete="email" maxLength={254} value={form.email} onChange={onChange} />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>
            <div className="field">
              <label htmlFor="c-phone">Phone (optional)</label>
              <input id="c-phone" name="phone" type="tel" className="input" autoComplete="tel" maxLength={40} value={form.phone} onChange={onChange} />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
            <div className="field">
              <label htmlFor="c-topic">Topic</label>
              <select id="c-topic" name="topic" className="input" value={form.topic} onChange={onChange}>
                {TOPICS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="field field--full">
              <label htmlFor="c-msg">Message</label>
              <textarea id="c-msg" name="message" className="input" maxLength={4000} value={form.message} onChange={onChange} />
              {errors.message && <span className="field-error">{errors.message}</span>}
            </div>
            <HiddenCheck id="c-website" value={form.website} onChange={(website) => setForm((f) => ({ ...f, website }))} />
            {failed && <p className="field-error field--full" role="alert">{failed}</p>}
            <button className="btn field--full" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send Message'}</button>
          </form>
        )}
      </section>
    </>
  );
}
