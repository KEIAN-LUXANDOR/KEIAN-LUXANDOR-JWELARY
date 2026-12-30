import Link from 'next/link';
import HelpBand from '@/components/common/HelpBand';
import PageHero from '@/components/common/PageHero';
import Icon from '@/components/ui/Icon';
import Media from '@/components/ui/Media';
import { TIMES } from '@/config/company';

// Shown at: /about
export default function AboutUsPage() {
  return (
    <>
      <PageHero title="Our Story" text="We make lab-grown diamond jewelry in solid gold, one order at a time." crumbs={[{ label: 'About Us' }]} />

      <section className="section container split" id="craft">
        <Media src="/images/ring-solitaire.webp" alt="Solitaire ring in yellow gold" kind="ring" ratio="4 / 5" />
        <div className="split__copy">
          <h2>Our Studio in Surat</h2>
          <p>
            Keian Luxandor is a jewelry studio in Surat, India, a city known for diamond cutting. We make our rings, earrings,
            bracelets and pendants there.
          </p>
          <p>We use lab-grown diamonds, set in solid 9K, 14K and 18K gold. They are real diamonds, grown in a laboratory instead of mined.</p>
          <Link href="/our-values" className="k-arrow">Our Promise <Icon name="arrowRight" size={16} /></Link>
        </div>
      </section>

      <section className="section container split split--reverse" id="made-for-you">
        <Media src="/images/bracelet-marquise.webp" alt="Marquise diamond bracelet" kind="bracelet" ratio="4 / 5" />
        <div className="split__copy">
          <h2>How We Work</h2>
          <p>
            We don’t keep finished stock. When you order, we make your piece in the gold and US ring size you choose.
          </p>
          <p>It takes {TIMES.making}. We check each stone and setting before it ships, insured, to your door.</p>
          <Link href="/shipping-policy" className="k-arrow">Shipping &amp; Delivery <Icon name="arrowRight" size={16} /></Link>
        </div>
      </section>

      <section className="section container split" id="service">
        <Media src="/images/earring-petal.webp" alt="Petal drop earrings" kind="earrings" ratio="4 / 5" />
        <div className="split__copy">
          <h2>Talk to Us First</h2>
          <p>Book a one-to-one video or phone appointment to compare styles, check your size or talk through an idea of your own.</p>
          <Link href="/contact" className="btn btn--outline">Contact Us</Link>
        </div>
      </section>
      <HelpBand />
    </>
  );
}
