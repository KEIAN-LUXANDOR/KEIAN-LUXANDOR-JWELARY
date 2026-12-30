import Link from 'next/link';
import { METAL_CATEGORIES } from '@/config/categories';
import type { MetalCategoryId } from '@/lib/types/catalog';

const SWATCH: Record<MetalCategoryId, string> = { gold: 'var(--metal-yellow-gold)', silver: 'var(--metal-silver)', rose: 'var(--metal-rose-gold)', white: 'var(--metal-white-gold)' };

/** Links between the four metal pages. */
export default function MetalCategoryNav({ active }: { active?: MetalCategoryId }) {
  return (
    <nav className="metal-nav container" aria-label="Shop by metal">
      {Object.values(METAL_CATEGORIES).map((m) => (
        <Link key={m.id} href={`/${m.slug}`} className={`metal-nav__link ${active === m.id ? 'is-active' : ''}`} aria-current={active === m.id ? 'page' : undefined}>
          <span className="metal-nav__swatch" style={{ background: SWATCH[m.id] }} aria-hidden="true" />
          {m.label}
        </Link>
      ))}
    </nav>
  );
}
