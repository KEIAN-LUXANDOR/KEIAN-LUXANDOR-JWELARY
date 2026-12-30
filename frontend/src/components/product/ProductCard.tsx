'use client';

import ProductTile from './ProductTile';
import Icon from '@/components/ui/Icon';
import { useUI } from '@/components/providers/UIProvider';
import { useWishlist } from '@/components/wishlist/useWishlist';
import { formatPrice } from '@/lib/formatPrice';
import type { Product } from '@/lib/types/product';
import { metalColor, otherPhoto, priceFrom, productHref } from '@/lib/catalog/product';

/** Displays a ring, necklace, pendant… with a wishlist heart. Clicking the photo or name opens the product page (metal, size and Add to Bag are there). */
export default function ProductCard({ product }: { product: Product }) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { showToast } = useUI();
  const saved = isWishlisted(product.id);
  // Carat in the gold label, unless the name already says it ("… - 2.99 ct").
  const carat = product.caratWeight && !/\bct\b/i.test(product.name) ? ` · ${product.caratWeight.toFixed(2)} ct. tw.` : '';
  // One dot per metal colour (14K and 18K yellow gold share a dot).
  const swatches: { label: string; color: string }[] = [];
  (product.variants?.length ? product.variants.map((v) => v.metal) : [product.metal]).filter(Boolean).forEach((m) => {
    const color = metalColor(m);
    const same = swatches.find((s) => s.color === color);
    if (!same) swatches.push({ label: m, color });
    else if (!same.label.includes(m)) same.label += ` / ${m}`;
  });

  const varies = priceFrom(product, product.metal).varies;

  return (
    <ProductTile
      href={productHref(product)}
      name={product.name}
      price={`${varies ? 'From ' : ''}${formatPrice(product.price)}`}
      before={!varies && product.compareAtPrice ? formatPrice(product.compareAtPrice) : undefined}
      tone={product.tone}
      label={product.type}
      image={product.image}
      otherImage={otherPhoto(product)}
      badge={product.badge}
      eyebrow={`${product.type}${carat}`}
      swatches={swatches}
      actions={
        <button
          className={`pcard__wish ${saved ? 'is-saved' : ''}`}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => {
            toggleWishlist(product);
            showToast(saved ? 'Removed from wishlist' : 'Added to wishlist');
          }}
        >
          <Icon name="heart" size={18} filled={saved} />
        </button>
      }
    />
  );
}
