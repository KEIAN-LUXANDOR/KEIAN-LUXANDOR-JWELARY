'use client';

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUI } from '@/components/providers/UIProvider';
import useDialogFocus from '@/lib/hooks/useDialogFocus';
import useEscapeKey from '@/lib/hooks/useEscapeKey';
import useLockBodyScroll from '@/lib/hooks/useLockBodyScroll';
import { formatPrice } from '@/lib/formatPrice';
import Icon from '@/components/ui/Icon';
import Media from '@/components/ui/Media';
import { productHref } from '@/lib/catalog/product';
import useSearch, { usePopularSearches } from './useSearch';
import { searchHref } from '@/lib/catalog/search';
import './SearchOverlay.css';

export default function SearchOverlay() {
  const { overlay, close } = useUI();
  const isOpen = overlay === 'search';
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useLockBodyScroll(isOpen);
  useEscapeKey(close, isOpen);
  useDialogFocus(boxRef, isOpen);

  useEffect(() => {
    if (isOpen) window.setTimeout(() => inputRef.current?.focus(), 50);
  }, [isOpen]);

  const { products: found, collections, loading, failed } = useSearch(query, 6);
  const products = found.slice(0, 4);
  const popular = usePopularSearches(isOpen);

  if (!isOpen) return null;

  const submit = (e: FormEvent<HTMLFormElement> | MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(searchHref(query));
    close();
  };

  return (
    <div ref={boxRef} className="search-ov" role="dialog" aria-modal="true" aria-label="Search">
      <div className="search-ov__scrim" onClick={close} />
      <div className="search-ov__panel">
        <form className="search-ov__form container" onSubmit={submit} role="search">
          <Icon name="search" size={22} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rings, earrings, collections…"
            aria-label="Search the store"
          />
          {query && (
            <button type="button" className="search-ov__clear" onClick={() => setQuery('')}>
              Clear
            </button>
          )}
          <button type="button" className="header__icon-btn" onClick={close} aria-label="Close search">
            <Icon name="close" />
          </button>
        </form>

        <div className="search-ov__results container">
          {!query && popular.length > 0 && (
            <div>
              <p className="eyebrow muted">Popular Searches</p>
              <div className="search-ov__chips">
                {popular.map((s) => (
                  <button key={s} onClick={() => setQuery(s)} className="search-ov__chip">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query && (
            <div className="search-ov__grid">
              <div>
                <p className="eyebrow muted">Collections</p>
                <ul className="search-ov__cols">
                  {collections.length === 0 && <li className="muted">No matching collections</li>}
                  {collections.map((c) => (
                    <li key={c.to}>
                      <Link href={c.to}>
                        {c.label} <span className="muted">· {c.group}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow muted">Products</p>
                <div className="search-ov__products">
                  {loading && <p className="muted" role="status">Searching…</p>}
                  {failed && <p className="muted" role="alert">Search isn’t available right now. Please try again in a moment.</p>}
                  {!loading && !failed && products.length === 0 && <p className="muted">No products found for “{query}”.</p>}
                  {products.map((p) => (
                    <Link key={p.id} href={productHref(p)} className="search-ov__product">
                      <Media src={p.image} tone={p.tone} label={p.type} alt="" />
                      <span>{p.name}</span>
                      <span className="muted">{formatPrice(p.price)}</span>
                    </Link>
                  ))}
                </div>
                {products.length > 0 && (
                  <button className="link-underline" onClick={submit}>
                    View all {found.length} results
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}