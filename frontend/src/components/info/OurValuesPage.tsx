import Link from 'next/link';
import HelpBand from '@/components/common/HelpBand';
import PageHero from '@/components/common/PageHero';
import { ShippingText } from '@/components/providers/ShippingContext';
import { RETURN_DAYS, TIMES } from '@/config/company';

const VALUES: { id: string; title: string; text: string }[] = [
  { id: 'quality', title: 'Checked Before Shipping', text: 'We check each stone and setting before a piece is sent to you.' },
  { id: 'warranty', title: 'Lifetime Warranty', text: 'Manufacturing defects are covered for as long as you own your piece.' },
  { id: 'returns', title: `${RETURN_DAYS}-Day Returns`, text: `Not right for you? Send it back within ${RETURN_DAYS} days of delivery, unworn.` },
  { id: 'shipping', title: 'Insured Shipping', text: '{shipping}' },
  { id: 'diamonds', title: 'Lab-Grown Diamonds', text: 'Real diamonds with the same sparkle and hardness, and a certificate from an independent laboratory.' },
  { id: 'made-to-order', title: 'Made to Order', text: `We make your piece in your metal and size, in ${TIMES.making}.` },
  { id: 'appointment', title: 'Personal Appointments', text: 'Meet a Keian expert by video or phone to find the right piece.' },
];

// Shown at: /our-values
export default function OurValuesPage() {
  return (
    <>
      <PageHero title="Our Promise" text="What you get with every order." crumbs={[{ label: 'About Us', to: '/about' }, { label: 'Our Promise' }]} />
      <section className="section container">
        <div className="values">
        {VALUES.map((v) => (
          <article key={v.id} id={v.id} className="value">
            <h2>{v.title}</h2>
            <p className="muted">{v.text === '{shipping}' ? <ShippingText kind="detail" /> : v.text}</p>
          </article>
        ))}
        </div>
        <div className="promise-more">
          <Link href="/warranty" className="k-arrow">Warranty &amp; Care</Link>
          <Link href="/return-policy" className="k-arrow">Returns &amp; Refunds</Link>
          <Link href="/shipping-policy" className="k-arrow">Shipping &amp; Delivery</Link>
        </div>
      </section>
      <HelpBand />
    </>
  );
}
