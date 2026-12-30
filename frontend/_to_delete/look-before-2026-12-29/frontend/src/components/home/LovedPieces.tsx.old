import Link from 'next/link';
import HoverPhoto from '@/components/product/HoverPhoto';
import { formatPrice } from '@/lib/formatPrice';
import { metalLabel, metalsOf, otherPhoto, priceFrom, productHref, purityOf } from '@/lib/catalog/product';
import type { Product } from '@/lib/types/product';
import './LovedPieces.css';

/** "18K White Gold Lab-Grown Diamond Ring (2.38 ct. tw.)" → "Lab-Grown Diamond Ring": the metal stands next to the price. */
const shortName = (p: Product): string => {
  const metal = metalsOf(p).find((m) => p.name.includes(m)) ?? '';
  return p.name.replace(metal, '').replace(/\s*\([\d.]+ ct\. tw\.\)/, '').trim() || p.name;
};

/** Home "Pieces We Love": every piece fully visible, 3 in a row (2 on phones). The box at the end shows when it fills the last row. */
export default function LovedPieces({ products }: { products: Product[] }) {
  return (
    <ul className="pieces" aria-label="Pieces We Love">
      {products.map((p) => (
        <li key={p.id}>
          <Link href={productHref(p)} className="pieces__link">
            <HoverPhoto src={p.image} other={otherPhoto(p)} tone={p.tone} label={p.type} />
            <h3 className="pieces__name">{shortName(p)}</h3>
            <p className="pieces__price">
              <span>{`${priceFrom(p, p.metal).varies ? 'From ' : ''}${formatPrice(p.price)}`}</span>{' '}
              <span>{/^\d+K\b/.test(p.metal) ? `in ${purityOf(p.metal)} gold` : metalLabel(p.metal)}</span>
            </p>
          </Link>
        </li>
      ))}
      {products.length % 3 === 2 && (
        <li className="pieces__idea">
          <h3>Something else in mind?</h3>
          <p>Tell us your idea and we will help you choose.</p>
          <Link href="/contact" className="k-arrow">Talk to Us</Link>
        </li>
      )}
    </ul>
  );
}
