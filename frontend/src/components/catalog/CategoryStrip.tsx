import Link from 'next/link';
import { CATEGORIES, CATEGORY_INTRO } from '@/config/home';
import { categoryKey, type SiteImages } from '@/lib/shop/siteImages';
import Icon from '@/components/ui/Icon';
import Media from '@/components/ui/Media';

/** "Shop by Category" tiles on the home page: square photos, name underneath. */
export default function CategoryStrip({ images }: { images: SiteImages }) {
  return (
    <section className="categories" aria-labelledby="categories-title">
      <div className="home-wrap">
        <div className="categories__head">
          <h2 id="categories-title">{CATEGORY_INTRO.title}</h2>
        </div>
        <ul className="categories__list">
          {CATEGORIES.map((c) => (
            <li key={c.label}>
              <Link href={c.to} className="categories__item">
                <Media tone={c.tone} label={c.label} ratio="1 / 1" src={images[categoryKey(c.label)] ?? c.image} sizes="(max-width: 767px) 50vw, 20vw" />
                <span className="categories__label"><span>{c.label}</span><Icon name="arrowRight" size={18} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
