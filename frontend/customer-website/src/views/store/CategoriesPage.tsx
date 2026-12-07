import Link from 'next/link';
import PageHero from '@/components/common/PageHero';
import Media from '@/components/ui/Media';
import { JEWELLERY_TYPES, METAL_CATEGORIES } from '@/components/catalog/categoryConfig';
import '@/components/catalog/categories.css';

// Shown at: /categories — tiles for every jewellery type and every metal.
// Categories come from components/catalog/categoryConfig.ts.
export default function CategoriesPage() {
  return (
    <>
      <PageHero title="Jewelry Categories" text="Browse by type of jewelry, or shop by metal." crumbs={[{ label: 'Shop', to: '/shop' }, { label: 'Categories' }]} />

      <section className="section container category-index">
        <h2 className="category-index__title">Shop by Type</h2>
        <ul className="category-index__grid">
          {Object.values(JEWELLERY_TYPES).map((t) => (
            <li key={t.id}>
              <Link href={`/${t.slug}`} className="category-index__item">
                <Media tone={t.tone} label={t.title} ratio="6 / 7" src={t.image} sizes="(max-width: 767px) 50vw, 20vw" />
                <span className="category-index__name serif">{t.title}</span>
                <span className="muted category-index__text">{t.description}</span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="category-index__title">Shop by Metal</h2>
        <ul className="category-index__grid category-index__grid--metals">
          {Object.values(METAL_CATEGORIES).map((m) => (
            <li key={m.id}>
              <Link href={`/${m.slug}`} className="category-index__item category-index__metal">
                <span className={`category-index__swatch category-index__swatch--${m.id}`} aria-hidden="true" />
                <span className="category-index__name serif">{m.label}</span>
                <span className="muted category-index__text">{m.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
