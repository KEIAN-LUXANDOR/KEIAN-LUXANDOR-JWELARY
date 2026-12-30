'use client';

import Link from 'next/link';
import { useRef, type CSSProperties } from 'react';
import Icon from '@/components/ui/Icon';
import useDialogFocus from '@/lib/hooks/useDialogFocus';
import useEscapeKey from '@/lib/hooks/useEscapeKey';
import useLockBodyScroll from '@/lib/hooks/useLockBodyScroll';
import { RING_GUIDE } from '@/config/ringGuide';
import { insideWidth, sizeText } from '@/lib/catalog/ringSize';
import './RingSizePanel.css';

export type RingSizeTab = 'sizes' | 'guide';

interface RingSizePanelProps {
  isOpen: boolean;
  tab: RingSizeTab;
  onTab: (tab: RingSizeTab) => void;
  sizes: string[];
  size: string | null;
  /** "Mon, Jan 18"; empty until it is worked out. */
  shipDate: string;
  onChoose: (size: string) => void;
  onClose: () => void;
}

const TABS: [RingSizeTab, string][] = [['sizes', 'Select Size'], ['guide', 'Size Guide']];

/** How to measure, the chart in millimeters and tips. */
function Guide({ sizes, size }: { sizes: string[]; size: string | null }) {
  const { ring, finger, chart, tips } = RING_GUIDE;
  return (
    <div className="rsize__guide">
      {[ring, finger].map((g) => (
        <section key={g.title}>
          <h3>{g.title}</h3>
          <p>{g.text}</p>
        </section>
      ))}
      <section>
        <h3>{chart.title}</h3>
        <table>
          <thead>
            <tr>{chart.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
          </thead>
          <tbody>
            {sizes.map((s) => {
              const width = insideWidth(s);
              return width === null ? null : (
                <tr key={s} className={size === s ? 'is-active' : ''}>
                  <th scope="row"><span dir="ltr">{sizeText(s)}</span></th>
                  <td><span dir="ltr">{`${width.toFixed(1)} mm`}</span></td>
                  <td><span dir="ltr">{`${(width * Math.PI).toFixed(1)} mm`}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <section>
        <h3>{tips.title}</h3>
        <ul>{tips.list.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>
    </div>
  );
}

/** Product page → ring size: a panel from the right (from below on phones) with two tabs: every US size with its inside width (one click chooses and closes), and how to measure. */
export default function RingSizePanel({ isOpen, tab, onTab, sizes, size, shipDate, onChoose, onClose }: RingSizePanelProps) {
  const box = useRef<HTMLDivElement>(null);
  useLockBodyScroll(isOpen);
  useEscapeKey(onClose, isOpen);
  useDialogFocus(box, isOpen);
  if (!isOpen) return null;

  return (
    <div ref={box} className="rsize" role="dialog" aria-modal="true" aria-label="Ring Size">
      <div className="rsize__scrim" onClick={onClose} />
      <div className="rsize__panel">
        <div className="rsize__head">
          <h2>Ring Size</h2>
          <button onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div className="rsize__tabs" role="tablist">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              id={`rsize-${key}`}
              role="tab"
              aria-selected={tab === key}
              aria-controls="rsize-tab"
              tabIndex={tab === key ? 0 : -1}
              onClick={() => onTab(key)}
              onKeyDown={(e) => {
                if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                const other = key === 'sizes' ? 'guide' : 'sizes';
                onTab(other);
                document.getElementById(`rsize-${other}`)?.focus();
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div key={tab} id="rsize-tab" className="rsize__tab" role="tabpanel" aria-labelledby={`rsize-${tab}`}>
          {tab === 'sizes' ? (
            <>
              <p className="rsize__sub">US size and inside width of the ring</p>
              <ul className="rsize__list" style={{ '--rows': Math.ceil(sizes.length / 2) } as CSSProperties}>
                {sizes.map((s) => {
                  const width = insideWidth(s);
                  return (
                    <li key={s}>
                      <button className={size === s ? 'is-active' : ''} aria-pressed={size === s} onClick={() => onChoose(s)}>
                        <b dir="ltr">{sizeText(s)}</b>
                        {width !== null && <small dir="ltr">{`${width.toFixed(1)} mm`}</small>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <Guide sizes={sizes} size={size} />
          )}
        </div>
        <div className="rsize__foot">
          {shipDate && (
            <p>
              <span>Made to order for you</span>
              <span>{`Ships by ${shipDate}`}</span>
            </p>
          )}
          <span className="muted">US sizes. Need a quarter size? <Link href="/contact" className="k-link">Ask us</Link></span>
        </div>
      </div>
    </div>
  );
}
