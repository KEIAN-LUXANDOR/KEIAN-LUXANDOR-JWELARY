'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import type { Tone } from '@/lib/types/common';
import Media, { type MediaKind } from '@/components/ui/Media';
import Icon from '@/components/ui/Icon';
import useLockBodyScroll from '@/lib/hooks/useLockBodyScroll';
import useEscapeKey from '@/lib/hooks/useEscapeKey';
import './ImageGallery.css';

export interface GalleryItem {
  id: string;
  label: string; // accessible name, e.g. "View photo 2"
  src?: string; // photo, or a video's cover picture
  /** Set for a video: plays in the gallery. */
  video?: { src: string; poster?: string };
  alt?: string;
  kind?: MediaKind;
  placeholderLabel?: string; // picks the placeholder drawing when there is no src
}

interface ImageGalleryProps {
  items: GalleryItem[];
  tone: Tone;
  alt: string;
  /** Extra content over the first photo (e.g. a badge). */
  overlay?: ReactNode;
}

/**
 * Product photos the way luxury jewellery sites show them (22 Dec 2026):
 * - computer: two photos or videos per row from the first row on; nothing hidden in a strip.
 * - phone: swipe through them, with small dots underneath.
 * - click / tap any photo: full-screen viewer with zoom, thin arrows, counter and small pictures.
 * Any number of photos and videos. Photos fill their square; see-through PNGs sit on light grey (--c-photo).
 */
/** Computer: how many show before "View all" (4 rows of two). */
const SHOWN_FIRST = 8;
/** Phone: more than this, a "3 / 15" count replaces the dots. */
const MAX_DOTS = 8;

export default function ImageGallery({ items, tone, alt, overlay }: ImageGalleryProps) {
  const [viewer, setViewer] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const hidden = Math.max(0, items.length - SHOWN_FIRST);
  const photos = items.filter((i) => !i.video).length;
  const videos = items.length - photos;
  const allLabel = [photos && `${photos} photo${photos > 1 ? 's' : ''}`, videos && `${videos} video${videos > 1 ? 's' : ''}`].filter(Boolean).join(' & ');
  const track = useRef<HTMLDivElement>(null);

  // Phone swipe: which photo is in view (for the dots).
  const onScroll = () => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };
  const goTo = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' });

  return (
    <div className="pdp__gallery">
      <div className={`pdp__media ${hidden && !showAll ? 'is-collapsed' : ''}`} ref={track} onScroll={onScroll}>
        {items.map((item, i) => (
          <div key={item.id} className={`pdp__tile ${i >= SHOWN_FIRST ? 'pdp__tile--extra' : ''}`}>
            {item.video ? (
              <video preload={i < SHOWN_FIRST ? 'metadata' : 'none'} className="pdp__tile-video" src={item.video.src} poster={item.video.poster} muted autoPlay loop playsInline aria-label={item.alt || alt} />
            ) : (
              <Media src={item.src} alt={item.alt || `${alt}, photo ${i + 1}`} tone={tone} kind={item.kind} label={item.placeholderLabel} ratio="1 / 1" eager={i < 2} />
            )}
            <button type="button" className="pdp__tile-open" onClick={() => setViewer(i)} aria-label={`Open ${item.video ? 'video' : 'photo'} ${i + 1} of ${items.length} full screen`}>
              {item.video && (
                <span className="pdp__tile-play">
                  <Icon name="chevronRight" size={14} /> Video
                </span>
              )}
            </button>
            {i === 0 && overlay}
          </div>
        ))}
      </div>
      {hidden > 0 && (
        <button type="button" className="pdp__all" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
          {showAll ? 'Show fewer' : `View all ${allLabel}`}
          <Icon name={showAll ? 'chevronUp' : 'chevronDown'} size={14} />
        </button>
      )}
      {items.length > 1 && items.length <= MAX_DOTS && (
        <div className="pdp__dots" aria-hidden="true">
          {items.map((item, i) => (
            <button key={item.id} type="button" tabIndex={-1} className={i === slide ? 'is-active' : ''} onClick={() => goTo(i)} />
          ))}
        </div>
      )}
      {items.length > MAX_DOTS && (
        <p className="pdp__swipe-count" aria-live="polite">
          {slide + 1} / {items.length}
        </p>
      )}
      {viewer !== null && <Viewer items={items} tone={tone} alt={alt} start={viewer} onClose={() => setViewer(null)} />}
    </div>
  );
}

/** Full-screen viewer: one photo at a time, click to zoom, ← → to move, Esc to close. */
function Viewer({ items, tone, alt, start, onClose }: { items: GalleryItem[]; tone: Tone; alt: string; start: number; onClose: () => void }) {
  const [active, setActive] = useState(start);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const count = items.length;
  const current = items[active];
  const canZoom = Boolean(current?.src && !current.video);
  const close = useCallback(() => onClose(), [onClose]);

  useLockBodyScroll(true);
  useEscapeKey(close);
  const go = useCallback(
    (step: number) => {
      setZoom(null);
      setActive((i) => (i + step + count) % count);
    },
    [count],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const zoomAt = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  return (
    <div className="pdp-viewer" role="dialog" aria-modal="true" aria-label={`${alt} — photos`}>
      <div className="pdp-viewer__top">
        <span className="pdp-viewer__count">
          {active + 1} / {count}
        </span>
        <button type="button" className="pdp-viewer__close" onClick={close} aria-label="Close" autoFocus>
          <Icon name="close" size={22} strokeWidth={1} />
        </button>
      </div>
      <div
        className={`pdp-viewer__stage ${canZoom ? 'can-zoom' : ''} ${zoom ? 'is-zoom' : ''}`}
        onClick={(e) => canZoom && setZoom(zoom ? null : zoomAt(e))}
        onMouseMove={(e) => zoom && setZoom(zoomAt(e))}
        style={zoom ? ({ '--zx': `${zoom.x}%`, '--zy': `${zoom.y}%` } as CSSProperties) : undefined}
      >
        {current?.video ? (
          <video key={current.video.src} className="pdp-viewer__video" src={current.video.src} poster={current.video.poster} controls autoPlay playsInline aria-label={current.alt || alt} />
        ) : (
          current && <Media src={current.src} alt={current.alt || alt} tone={tone} kind={current.kind} label={current.placeholderLabel} ratio="1 / 1" eager />
        )}
      </div>
      {count > 1 && (
        <>
          <button type="button" className="pdp-viewer__nav pdp-viewer__nav--prev" onClick={() => go(-1)} aria-label="Previous photo">
            <Icon name="chevronLeft" size={30} strokeWidth={1} />
          </button>
          <button type="button" className="pdp-viewer__nav pdp-viewer__nav--next" onClick={() => go(1)} aria-label="Next photo">
            <Icon name="chevronRight" size={30} strokeWidth={1} />
          </button>
          <div className="pdp-viewer__thumbs">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={i === active ? 'is-active' : ''}
                onClick={() => {
                  setZoom(null);
                  setActive(i);
                }}
                aria-label={item.label}
                aria-current={i === active ? 'true' : undefined}
              >
                <Media src={item.src} alt="" tone={tone} kind={item.kind} label={item.placeholderLabel} />
              </button>
            ))}
          </div>
        </>
      )}
      {canZoom && <p className="pdp-viewer__hint">{zoom ? 'Click to zoom out' : 'Click to zoom in'}</p>}
    </div>
  );
}
