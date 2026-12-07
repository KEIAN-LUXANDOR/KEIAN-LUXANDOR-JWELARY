import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Tone } from '@/lib/types/common';
import Media from '@/components/ui/Media';
import './ProductTile.css';

export interface ProductTileProps {
  href: string;
  name: string;
  price: string;
  tone: Tone;
  /** Used to pick a placeholder drawing when there is no image. */
  label: string;
  image?: string;
  badge?: string | null;
  /** Buttons over the image (wishlist, quick add). Supplied by components/product/ProductCard.tsx. */
  actions?: ReactNode;
}

/** Presentational product tile. ProductCard.tsx (same folder) adds the cart & wishlist buttons. */
export default function ProductTile({ href, name, price, tone, label, image, badge, actions }: ProductTileProps) {
  return (
    <article className="pcard">
      <div className="pcard__media">
        <Link href={href} aria-label={name} tabIndex={-1}>
          <Media src={image} tone={tone} label={label} alt={name} ratio="4 / 5" />
        </Link>
        {badge && <span className="pcard__badge">{badge}</span>}
        {actions}
      </div>
      <Link href={href} className="pcard__info">
        <h3 className="pcard__name">{name}</h3>
        <p className="pcard__price">{price}</p>
      </Link>
    </article>
  );
}
