'use client';

import { useUI } from '@/components/providers/UIProvider';
import Icon from '@/components/ui/Icon';
import { COMPANY } from '@/config/company';
import { SITE } from '@/config/site';

/** "Need help?" band at the end of policy, help and guide pages. */
export default function HelpBand() {
  const { open } = useUI();
  return (
    <section className="help-band">
      <div className="container">
        <h2>Need Help?</h2>
        <p className="muted">{COMPANY.hours}</p>
        <ul>
          <li><a href={`mailto:${SITE.email}`}><Icon name="mail" size={18} /> {SITE.email}</a></li>
          {SITE.phone && <li><a href={`tel:${SITE.phone.replace(/[^\d+]/g, '')}`}><Icon name="phone" size={18} /> {SITE.phone}</a></li>}
        </ul>
        <button type="button" className="btn" onClick={() => open('appointment')}>Book an Appointment</button>
      </div>
    </section>
  );
}
