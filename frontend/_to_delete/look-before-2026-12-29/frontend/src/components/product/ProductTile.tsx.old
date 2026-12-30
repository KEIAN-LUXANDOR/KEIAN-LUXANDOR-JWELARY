import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Tone } from '@/lib/types/common';
import HoverPhoto from './HoverPhoto';
import './ProductTile.css';

export interface ProductTileProps {
  href: string;
  name: string;
  price: string;
  /** Earlier price, shown crossed out. */
  before?: string;
  tone: Tone;
  /** Used to pick a placeholder drawing when there is no image. */
  label: string;
  image?: string;
  /** Another side of the piece, shown while the mouse is on the photo. */
  otherImage?: string;
  badge?: string | null;
  /** Small gold line above the name, e.g. "Bracelet · 10.12 ct". */
  eyebrow?: string;
  /** Metal colours this piece comes in (CSS colour values from tokens.css). */
  swatches?: { label: string; color: string }[];
  /** Button over the image (wishlist heart). Supplied by components/product/ProductCard.tsx. */
  actions?: ReactNode;
}

/** Presentational product tile. ProductCard.tsx (same folder) adds the cart & wishlist buttons. */
export default function ProductTile({ href, name, price, before, tone, label, image, otherImage, badge, eyebrow, swatches, actions }: ProductTileProps) {
  return (
    <article className="pcard">
      <div className="pcard__media">
        <Link href={href} aria-label={name} tabIndex={-1}>
          <HoverPhoto src={image} other={otherImage} tone={tone} label={label} alt={name} />
        </Link>
        {badge && <span className="pcard__badge">{badge}</span>}
        {actions}
      </div>
      <Link href={href} className="pcard__info">
        {eyebrow && <p className="pcard__eyebrow">{eyebrow}</p>}
        <h3 className="pcard__name">{name}</h3>
        <div className="pcard__row">
          <p className="pcard__price">{price}{before && <s aria-label={`Before ${before}`}>{before}</s>}</p>
          {swatches && swatches.length > 0 && (
            <ul className="pcard__swatches" aria-label={`Available in ${swatches.map((s) => s.label).join(', ')}`}>
              {swatches.map((s) => (
                <li key={s.label} style={{ background: s.color }} title={s.label} />
              ))}
            </ul>
          )}
        </div>
      </Link>
    </article>
  );
}
