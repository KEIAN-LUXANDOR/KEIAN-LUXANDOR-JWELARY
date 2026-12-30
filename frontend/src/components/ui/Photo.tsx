'use client';

import { useCallback, type ImgHTMLAttributes } from 'react';
import { isOnWhite } from '@/lib/photo/isOnWhite';

/** Class for a photo on white: its white becomes the grey behind it (Media.css). */
const mark = (img: HTMLImageElement) => img.classList.toggle('is-on-white', isOnWhite(img));

/**
 * A photo. A model photo, or any photo with its own background, is shown exactly as it is.
 * Only a product on a white background gets the photo grey instead of the white.
 */
export default function Photo(props: ImgHTMLAttributes<HTMLImageElement>) {
  // The photo can be loaded before React starts, so look at it here as well as in onLoad.
  const ready = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth) mark(img);
  }, []);
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...props} ref={ready} onLoad={(e) => mark(e.currentTarget)} />;
}
