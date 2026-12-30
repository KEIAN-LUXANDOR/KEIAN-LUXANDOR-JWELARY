import Link from 'next/link';
import { HERO } from '@/config/home';
import type { SiteImages } from '@/lib/shop/siteImages';
import { bannerMedia } from '@/lib/shop/bannerMedia';
import HeroVideo from './HeroVideo';
import type { HeroBanner } from '@/lib/catalog/heroBanner';

// Home page hero, behind the see-through header.
// Content comes from Admin → Banners ("Home — main banner") when the backend has it, else from config/home.ts (HERO)
// with the photos from Admin → Pages → Home Page.
// layout 'full' = photo fills the screen, text centred near the bottom.
// layout 'wide' = the same photo size, dark fade behind the text on the left. Phones: the tall photo for both.
// Few words on purpose: small line, title, one button ("Book an Appointment" is in the bar above the menu).
// The page is made with the right banner on the server, so visitors never see another one first.
export default function Hero({ banner, images }: { banner: HeroBanner | null; images: SiteImages }) {
  const hero = {
    layout: banner?.layout ?? HERO.layout,
    eyebrow: banner?.subtitle ?? HERO.eyebrow,
    text: banner ? banner.text ?? '' : HERO.text,
    image: banner?.image ?? images.hero ?? HERO.image,
    mobileImage: banner ? banner.mobileImage || undefined : images.hero_phone ?? (images.hero ? undefined : HERO.mobileImage),
    cta: banner?.ctaLabel ? { label: banner.ctaLabel, to: banner.ctaLink || '/' } : HERO.cta,
  };
  const computer = bannerMedia(hero.image);
  const phone = hero.mobileImage ? bannerMedia(hero.mobileImage) : computer; // nothing of its own: the same as on the computer
  const wide = hero.layout === 'wide';
  const alt = banner?.title ?? 'Diamond tennis bracelets stacked on a wrist';

  return (
    <section className={`hero ${wide ? 'hero--wide' : ''}`}>
      <div className="hero__photo">
        <picture>
          {phone.photo && phone !== computer && <source media="(max-width: 767px)" srcSet={phone.photo} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {computer.photo && <img src={computer.photo} alt={alt} fetchPriority="high" />}
        </picture>
        {(computer.video || phone.video) && <HeroVideo computer={computer.video} phone={phone.video} />}
      </div>
      <div className="hero__content container">
        {hero.eyebrow && <p className="hero__eyebrow">{hero.eyebrow}</p>}
        <h1>{banner?.title ?? HERO.title}</h1>
        {hero.text && <p className="hero__text">{hero.text}</p>}
        <div className="hero__links">
          <Link href={hero.cta.to} className="btn-photo">{hero.cta.label}</Link>
        </div>
      </div>
    </section>
  );
}
