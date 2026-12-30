'use client';

import { useMemo, useState } from 'react';
import Card from '@/components/admin/common/Card';
import IconButton from '@/components/admin/buttons/IconButton';
import SearchInput from '@/components/admin/forms/SearchInput';
import ProductThumb from '@/components/admin/common/ProductThumb';
import { StatusBadge } from '@/components/admin/common/Badge';
import { MAX_HOME_PRODUCTS, pickInOrder } from '@/lib/shop/homeProducts';
import type { Product } from '@/lib/types/admin';

interface HomeProductsProps {
  products: Product[];
  chosen: string[];
  /** false = nothing was ever chosen: the website picks some itself. */
  everChosen: boolean;
  onChange: (ids: string[]) => void;
}

/** Which products show in "Pieces We Love", and in which order. */
export default function HomeProducts({ products, chosen, everChosen, onChange }: HomeProductsProps) {
  const [query, setQuery] = useState('');
  const rows = useMemo(() => pickInOrder(products, chosen), [products, chosen]);
  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => p.status !== 'archived' && (!q || `${p.name} ${p.sku} ${p.type} ${p.metal}`.toLowerCase().includes(q)));
  }, [products, query]);

  const full = chosen.length >= MAX_HOME_PRODUCTS;
  const toggle = (id: string) => onChange(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);
  const move = (i: number, by: 1 | -1) => {
    const next = [...chosen];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };

  return (
    <>
      <Card title={`Pieces We Love: chosen products (${rows.length})`}>
        {rows.length ? (
          <ol className="chosen-products" aria-label="Chosen products in order">
            {rows.map((p, i) => (
              <li key={p.id} className="product-picker__row">
                <span className="muted chosen-products__number">{i + 1}</span>
                <ProductThumb src={p.images?.[0]} alt="" />
                <span className="product-picker__text">
                  <span className="cell-title">{p.name}</span>
                  <span className="cell-sub">{p.sku}</span>
                </span>
                {p.status !== 'active' && (
                  <span title="Shows on the website when the product is active">
                    <StatusBadge status={p.status} />
                  </span>
                )}
                <span className="row-actions">
                  <IconButton icon="arrowUp" label={`Move ${p.sku} earlier`} disabled={i === 0} onClick={() => move(i, -1)} />
                  <IconButton icon="arrowDown" label={`Move ${p.sku} later`} disabled={i === rows.length - 1} onClick={() => move(i, 1)} />
                  <IconButton icon="close" label={`Remove ${p.sku} from the home page`} onClick={() => toggle(p.id)} />
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="muted">
            {!everChosen
              ? 'Nothing chosen yet, so the website shows 8 products by itself. Choose products below and save.'
              : 'No products chosen: this part is hidden on the home page.'}
          </p>
        )}
      </Card>

      <Card title="Pieces We Love: add products">
        <div className="picker-toolbar">
          <SearchInput value={query} onChange={setQuery} placeholder="Search by name, SKU, type or metal" />
          <span className="muted">{full ? `At most ${MAX_HOME_PRODUCTS} products` : '5 or 8 products look best (3 in a row, with a "Talk to Us" box at the end)'}</span>
        </div>
        <ul className="product-picker" aria-label="All products">
          {found.map((p) => {
            const on = chosen.includes(p.id);
            return (
              <li key={p.id}>
                <label className={`product-picker__row ${on ? 'is-on' : ''}`}>
                  <input type="checkbox" checked={on} disabled={!on && full} onChange={() => toggle(p.id)} />
                  <ProductThumb src={p.images?.[0]} alt="" />
                  <span className="product-picker__text">
                    <span className="cell-title">{p.name}</span>
                    <span className="cell-sub">{[p.sku, p.type].filter(Boolean).join(' · ')}</span>
                  </span>
                  {p.status !== 'active' && <StatusBadge status={p.status} />}
                </label>
              </li>
            );
          })}
          {!found.length && <li className="muted product-picker__empty">No products match.</li>}
        </ul>
      </Card>
    </>
  );
}
