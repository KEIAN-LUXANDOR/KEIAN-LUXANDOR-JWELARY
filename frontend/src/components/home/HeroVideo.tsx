'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';

/**
 * The home banner's video, over its cover photo: silent, on repeat, with a pause button.
 * Loads only the one for this screen. Visitors who ask for less movement or less data keep the photo.
 */
export default function HeroVideo({ computer, phone }: { computer?: string; phone?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [paused, setPaused] = useState(false); // paused by the visitor
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const small = window.matchMedia('(max-width: 767px)');
    const choose = () => setSrc(small.matches ? phone : computer);
    choose();
    small.addEventListener('change', choose);
    return () => small.removeEventListener('change', choose);
  }, [computer, phone]);

  // Plays only while the banner is on screen.
  useEffect(() => {
    const video = ref.current;
    if (!video || !src) return undefined;
    video.muted = true; // browsers only start silent videos by themselves
    if (paused) {
      video.pause();
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [src, paused]);

  if (!src) return null;
  return (
    <>
      <video key={src} ref={ref} className={`hero__video ${ready ? 'is-ready' : ''}`} src={src} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} onPlaying={() => setReady(true)} />
      <button type="button" className="hero__pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play video' : 'Pause video'}>
        <Icon name={paused ? 'play' : 'pause'} size={18} />
      </button>
    </>
  );
}
