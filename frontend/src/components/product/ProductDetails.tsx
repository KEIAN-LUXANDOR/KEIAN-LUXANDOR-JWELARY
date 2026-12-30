'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Icon from '@/components/ui/Icon';
import Media from '@/components/ui/Media';
import { CHAT_ENABLED } from '@/config/site';
import { useUI } from '@/components/providers/UIProvider';
import { useCart } from '@/components/cart/useCart';
import { useWishlist } from '@/components/wishlist/useWishlist';
import { getCollectionTitle } from '@/lib/catalog/collectionTitle';
import { collectionHref } from '@/config/categories';
import { formatPrice } from '@/lib/formatPrice';
import useFetch from '@/lib/hooks/useFetch';
import useProductDetails from './useProductDetails';
import { getRelatedProducts } from '@/lib/api/products';
import type { Product } from '@/lib/types/product';
import { ShippingText, useShippingRules } from '@/components/providers/ShippingContext';
import { useRegion } from '@/components/providers/RegionContext';
import { shippingFor } from '@/lib/shop/shipping';
import { colorOf, colorPhotos, colorsOf, imageFor, isRing, metalColor, metalInColor, metalLabel, metalsOf, purityOf, descriptionFor, nameFor, optionFor, priceFor, priceFrom, sizesFor, storyPhoto } from '@/lib/catalog/product';
import { sizeInText } from '@/lib/catalog/ringSize';
import { shipByText } from '@/lib/shop/shipDate';
import { MADE_TO_ORDER, RETURN_DAYS } from '@/config/company';
import RingSizePanel, { type RingSizeTab } from './RingSizePanel';
import DetailsPanel from './DetailsPanel';
import ProductGallery from './ProductGallery';
import ProductSpecifications from './ProductSpecifications';
import ProductGrid from './ProductGrid';
import './ProductDetails.css';

function NotFound() {
  return (
    <section className="section container empty-state">
      <p className="eyebrow muted">404</p>
      <p className="title-text">We couldn’t find that page.</p>
      <Link href="/" className="btn">
        Back to Home
      </Link>
    </section>
  );
}

/** Product page. Step 1: the product — from the server, or loaded here (GET /api/products/slug/{slug}). */
export default function ProductDetails({ id, initialProduct }: { id: string; initialProduct?: Product }) {
  const { product, loading, error, notFound } = useProductDetails(id, initialProduct);

  if (loading) {
    return (
      <section className="section container empty-state">
        <p className="muted">Loading…</p>
      </section>
    );
  }
  if (notFound || !product) {
    if (error) {
      return (
        <section className="section container empty-state">
          <p className="title-text">We couldn’t load this piece right now.</p>
          <p className="muted">Please try again in a moment.</p>
          <button type="button" className="btn btn--outline" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </section>
      );
    }
    return <NotFound />;
  }
  return <ProductView key={product.id} product={product} />;
}

// Step 2: show the product.
function ProductView({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const shipping = useShippingRules();
  const { country, region, language } = useRegion();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { open, showToast } = useUI();
  const [metal, setMetal] = useState(product.metal);
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [pickSize, setPickSize] = useState(false); // the ring size panel is open
  const [sizeTab, setSizeTab] = useState<RingSizeTab>('sizes');
  const openSizes = (tab: RingSizeTab) => {
    setSizeTab(tab);
    setPickSize(true);
  };

  // "You May Also Like": other products from the same collection.
  const { data: related } = useFetch(() => getRelatedProducts(product, 4), product.id);

  // Only the metals and sizes this piece is really made in; each can have its own price.
  // First the color (yellow, rose, white gold, silver), then 9K, 14K or 18K.
  const metals = metalsOf(product);
  const colors = colorsOf(metals);
  const photos = colorPhotos(product, colors.map((c) => c.color)); // the piece in every color; without them gold circles
  const karats = colors.find((c) => c.color === colorOf(metal))?.metals ?? [];
  const ring = isRing(product);
  const sizes = sizesFor(product, metal);
  const lowest = priceFrom(product, metal);
  const from = sizes.length > 0 && !size && lowest.varies; // price depends on the size, none chosen yet
  const price = from ? lowest.price : priceFor(product, metal, size);
  const before = optionFor(product, metal, size)?.compareAtPrice;

  // Phone: a bar with the price and Add to Bag while the real button is out of view.
  const addRow = useRef<HTMLDivElement>(null);
  const sizeRow = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  // The customer's own date, so it is worked out in the browser.
  const [shipDate, setShipDate] = useState('');
  useEffect(() => setShipDate(shipByText(new Date(), language === 'en' ? 'en-US' : language)), [language]); // eslint-disable-line react-hooks/set-state-in-effect
  useEffect(() => {
    const el = addRow.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const chooseMetal = (next: string) => {
    setMetal(next);
    if (size && !sizesFor(product, next).includes(size)) setSize(null);
  };
  // Opened from a list filtered by metal: /product/…?metal=9K Yellow Gold
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('metal');
    if (wanted && metalsOf(product).includes(wanted)) setMetal(wanted); // eslint-disable-line react-hooks/set-state-in-effect
  }, [product]);
  const saved = isWishlisted(product.id);
  const collectionTitle = getCollectionTitle(product.collection);

  const handleAdd = () => {
    if (sizes.length > 0 && !size) {
      setSizeError(true);
      sizeRow.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      sizeRow.current?.querySelector<HTMLElement>('.pdp__size-open, .pdp__sizes button')?.focus({ preventScroll: true });
      if (ring) openSizes('sizes');
      return;
    }
    setSizeError(false);
    addToCart({ ...product, metal: metal || product.metal, name: nameFor(product, metal), image: imageFor(product, metal), price }, 1, size);
    showToast('Added to bag', { label: 'View Bag', to: '/cart' });
  };

  return (
    <div className="pdp">
      {/* Title for products without a web address yet; other pages set it in their metadata. */}
      {!product.slug && <title>{`${product.name} | Keian Luxandor`}</title>}
      <div className="container">
        <nav className="breadcrumbs pdp__crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href={collectionHref(product.collection)}>{collectionTitle}</Link> / <span aria-current="page">{nameFor(product, metal)}</span>
        </nav>

        <div className="pdp__grid">
          <ProductGallery product={product} metal={metal} />

          {/* Info */}
          <div className="pdp__info">
            <div className="pdp__head">
              <h1 className="pdp__title">{nameFor(product, metal)}</h1>
              <button
                className={`pdp__wish ${saved ? 'is-saved' : ''}`}
                onClick={() => {
                  toggleWishlist(product);
                  showToast(saved ? 'Removed from wishlist' : 'Added to wishlist');
                }}
                aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={saved}
              >
                <Icon name="heart" filled={saved} />
              </button>
            </div>
            {product.description && <p className="pdp__intro">{descriptionFor(product, metal)}</p>}
            {product.reviews > 0 && (
              <p className="pdp__rating" aria-label={`Rated ${Number(product.rating).toFixed(1)} out of 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Icon key={i} name="star" size={14} filled={i < Math.round(product.rating)} />
                ))}
                <span className="muted">({product.reviews})</span>
              </p>
            )}
            <section className="pdp__buy" aria-label="Choose and add to bag">
            <div className="pdp__price-row">
              <p className="pdp__price">
                {from && <small>From </small>}
                {formatPrice(price)}
                {before && !from && <s aria-label={`Before ${formatPrice(before)}`}>{formatPrice(before)}</s>}
              </p>
              {product.sku && <span className="muted">Style #{product.sku}</span>}
            </div>

            <div className="pdp__option">
              <p className="pdp__metal-name">
                Metal <span>{metalLabel(metal)}</span>
              </p>
              {colors.length > 1 && (
                <div className={`pdp__colors ${photos ? 'pdp__colors--photos' : ''}`}>
                  {colors.map(({ color }, i) => (
                    <button key={color} className={color === colorOf(metal) ? 'is-active' : ''} onClick={() => chooseMetal(metalInColor(metals, color, metal) ?? metal)} aria-pressed={color === colorOf(metal)}>
                      {photos ? (
                        <Media src={photos[i]} alt="" tone={product.tone} label={product.type} ratio="16 / 10" eager />
                      ) : (
                        <span className="pdp__dot" style={{ '--metal': metalColor(color) } as CSSProperties} aria-hidden="true" />
                      )}
                      <span>{color}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(karats.length > 1 || sizes.length > 0) && (
              <div className={`pdp__choices ${ring ? 'pdp__choices--two' : ''}`}>
                {karats.length > 1 && (
                  <div className="pdp__option pdp__option--purity">
                    <p className="pdp__label">Gold</p>
                    <div className="pdp__metals">
                      {karats.map((m) => (
                        <button key={m} className={metal === m ? 'is-active' : ''} onClick={() => chooseMetal(m)} aria-pressed={metal === m} aria-label={metalLabel(m)}>
                          {purityOf(m)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {sizes.length > 0 && (
                  <div className="pdp__option" ref={sizeRow}>
                    <div className="pdp__size-head">
                      <p className="pdp__label">{ring ? 'Ring Size (US)' : 'Size'}</p>
                      {ring && (
                        <button type="button" className="k-link" aria-haspopup="dialog" onClick={() => openSizes('guide')}>
                          Size Guide
                        </button>
                      )}
                    </div>
                    {ring ? (
                      <button type="button" className="input pdp__size-select pdp__size-open" aria-haspopup="dialog" aria-invalid={sizeError} onClick={() => openSizes('sizes')}>
                        <span>{size ? `Size ${sizeInText(size)}` : 'Select your size'}</span>
                        <Icon name="chevronRight" size={18} />
                      </button>
                    ) : (
                    <div className="pdp__sizes">
                      {sizes.map((s) => (
                        <button
                          key={s}
                          className={size === s ? 'is-active' : ''}
                          aria-pressed={size === s}
                          onClick={() => {
                            setSize(s);
                            setSizeError(false);
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    )}
                    {sizeError && <p className="field-error">Please select a size</p>}
                  </div>
                )}
              </div>
            )}

            <div className="pdp__actions" ref={addRow}>
              <button className="btn btn--block" onClick={handleAdd}>Add to Bag</button>
            </div>

            <div className="pdp__time">
              {shipDate && <p>{`Ships by ${shipDate}`}</p>}
              <small>{region === 'US' ? 'Made to order. Ships from India; US import duty may apply.' : 'Made to order. Ships from India; import duty may apply.'} <Link href="/shipping-policy#customs-duties-and-taxes" className="k-link">Details</Link></small>
            </div>

            <div className="pdp__help">
              <button className="k-link" onClick={() => open('appointment')}>Book an Appointment</button>
              {CHAT_ENABLED ? (
                <button className="k-link" onClick={() => open('chat')}>Chat with an Expert</button>
              ) : (
                <Link href="/contact" className="k-link">Ask an Expert</Link>
              )}
            </div>

            <div className="pdp__promise">
              <Link href="/our-values" className="pdp__promise-title">Our Promise <Icon name="chevronRight" size={16} /></Link>
              <ul>
                <li><Icon name="truck" size={18} /> <span>{shippingFor(shipping, country, price) === 0 ? 'Free insured shipping' : 'Insured shipping'}</span></li>
                <li><Icon name="refresh" size={18} /> <span>15-day returns</span></li>
                <li><Icon name="award" size={18} /> <span>Lifetime warranty</span></li>
                <li><Icon name="lock" size={18} /> <span>Secure checkout</span></li>
              </ul>
            </div>
            </section>
          </div>
        </div>
      </div>

      <section className="container pdp__story">
        <Media src={storyPhoto(product, metal)} alt={nameFor(product, metal)} tone={product.tone} label={product.type} ratio="5 / 4" />
        <div>
          <h2>Made for you, one at a time</h2>
          <p>{ring ? 'We start your ring after you order it. You choose the metal and the size, and we send it to your door, insured.' : 'We start your piece after you order it. You choose the metal, and we send it to your door, insured.'}</p>
          <DetailsPanel
            piece={{ name: nameFor(product, metal), image: imageFor(product, metal), tone: product.tone, type: product.type }}
            sections={[
              { title: 'Product Details', content: <ProductSpecifications product={product} selectedMetal={metal} size={size} /> },
              { title: 'Shipping & Returns', content: (
                <>
                  <p>
                    {MADE_TO_ORDER} <ShippingText kind="detail" /> You can return a piece within {RETURN_DAYS} days of delivery, unworn and with its papers.
                  </p>
                  <p className="pdp__more-links"><Link href="/shipping-policy" className="k-link">Shipping &amp; Delivery</Link> <Link href="/return-policy" className="k-link">Returns &amp; Refunds</Link></p>
                </>
              ) },
              { title: 'Warranty & Care', content: (
                <>
                  <p>Manufacturing defects are covered for as long as you own the piece. Clean it gently with warm water, mild soap and a soft brush.</p>
                  <p className="pdp__more-links"><Link href="/warranty" className="k-link">Warranty &amp; Care</Link></p>
                </>
              ) },
            ]}
          />
        </div>
      </section>

      {ring && (
        <RingSizePanel
          isOpen={pickSize}
          tab={sizeTab}
          onTab={setSizeTab}
          sizes={sizes}
          size={size}
          shipDate={shipDate}
          onClose={() => setPickSize(false)}
          onChoose={(s) => {
            setSize(s);
            setSizeError(false);
            setPickSize(false);
          }}
        />
      )}

      <div className={`pdp__bar ${showBar ? 'is-visible' : ''}`} inert={!showBar}>
        <p>
          <span>{from ? 'From ' : ''}{formatPrice(price)}</span>
          <small className="muted">{metalLabel(metal)}{size ? ` · Size ${sizeInText(size)}` : ''}</small>
        </p>
        <button className="btn" onClick={handleAdd}>{sizes.length > 0 && !size ? 'Choose Size' : 'Add to Bag'}</button>
      </div>

      {related && related.length > 0 && (
        <section className="container pdp__related" style={{ '--n': related.length } as CSSProperties}>
          <h2 className="section-head">You May Also Like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
