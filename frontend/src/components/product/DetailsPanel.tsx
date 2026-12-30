'use client';

import { useRef, useState, type ReactNode } from 'react';
import Icon from '@/components/ui/Icon';
import Media from '@/components/ui/Media';
import type { Tone } from '@/lib/types/common';
import useDialogFocus from '@/lib/hooks/useDialogFocus';
import useEscapeKey from '@/lib/hooks/useEscapeKey';
import useLockBodyScroll from '@/lib/hooks/useLockBodyScroll';
import './RingSizePanel.css'; // the same panel as Ring Size
import './DetailsPanel.css';

interface DetailsPanelProps {
  /** Small photo and name at the top of the panel. */
  piece: { name: string; image?: string; tone: Tone; type: string };
  sections: { title: string; content: ReactNode }[];
}

/**
 * Product page: Product Details, Shipping & Returns and Warranty & Care as three lines. A click opens
 * the text in a panel from the right (from below on phones). The texts are always in the page, so Google reads them.
 */
export default function DetailsPanel({ piece, sections }: DetailsPanelProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  const isOpen = chosen !== null;
  const close = () => setChosen(null);
  const box = useRef<HTMLDivElement>(null);
  useLockBodyScroll(isOpen);
  useEscapeKey(close, isOpen);
  useDialogFocus(box, isOpen);

  return (
    <>
      <div className="details">
        {sections.map(({ title }) => (
          <button key={title} type="button" aria-haspopup="dialog" onClick={() => setChosen(title)}>
            <span className="eyebrow">{title}</span>
            <Icon name="chevronRight" size={18} />
          </button>
        ))}
      </div>
      <div ref={box} className="rsize" role="dialog" aria-modal="true" aria-label={chosen ?? undefined} hidden={!isOpen}>
        <div className="rsize__scrim" onClick={close} />
        <div className="rsize__panel">
          <div className="rsize__head">
            <h2>{chosen}</h2>
            <button type="button" onClick={close} aria-label="Close"><Icon name="close" /></button>
          </div>
          <div className="details__piece">
            <Media src={piece.image} alt="" tone={piece.tone} label={piece.type} ratio="1 / 1" />
            <p>{piece.name}</p>
          </div>
          {sections.map(({ title, content }) => <div key={title} className="details__text" hidden={title !== chosen}>{content}</div>)}
        </div>
      </div>
    </>
  );
}
