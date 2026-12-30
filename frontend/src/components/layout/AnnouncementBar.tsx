'use client';

import Link from 'next/link';
import { UTILITY_LINKS } from '@/config/navigation';
import { ShippingText } from '@/components/providers/ShippingContext';
import { useUI } from '@/components/providers/UIProvider';

// Thin white bar above the header: store links, the shipping message and the region.
export default function AnnouncementBar() {
  const { open } = useUI();
  return (
    <div className="announce">
      <div className="container announce__inner">
        <div className="announce__links hide-mobile">
          {UTILITY_LINKS.map((u) => (
            <Link key={u.to} href={u.to}>{u.label}</Link>
          ))}
          <button type="button" onClick={() => open('appointment')}>Book an Appointment</button>
        </div>
        <p className="announce__message"><ShippingText kind="headline" /></p>
      </div>
    </div>
  );
}
