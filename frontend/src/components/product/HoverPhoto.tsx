'use client';

import { useState } from 'react';
import Media from '@/components/ui/Media';
import type { Tone } from '@/lib/types/common';
import './HoverPhoto.css';

interface HoverPhotoProps {
  src?: string;
  /** Another side of the piece. Shown while the mouse is on the photo. */
  other?: string;
  alt?: string;
  tone: Tone;
  label: string;
}

/** The photo of a piece in a list. With a mouse it shows another side; phones never load the second photo. */
export default function HoverPhoto({ src, other, alt = '', tone, label }: HoverPhotoProps) {
  const [ready, setReady] = useState('');
  const load = () => {
    if (!other || ready === other) return;
    const img = new Image();
    img.onload = () => setReady(other);   // only shown once it is fully loaded, so the box is never empty
    img.src = other;
  };
  return (
    <div className="hphoto" onPointerEnter={(e) => { if (e.pointerType === 'mouse') load(); }}>
      <Media src={src} tone={tone} label={label} alt={alt} ratio="1 / 1" />
      {other && ready === other && <Media className="hphoto__other" src={other} tone={tone} label={label} ratio="1 / 1" />}
    </div>
  );
}
