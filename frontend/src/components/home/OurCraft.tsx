'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { CRAFT } from '@/config/home';
import Icon from '@/components/ui/Icon';

// "Made to Order" section: ring video (or photo) on white, three steps beside it.
// The video only starts loading when the section is about to come on screen,
// so it does not slow down the top of the page.
function CraftVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    v.muted = true;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!v.src && CRAFT.video) v.src = CRAFT.video;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    }, { rootMargin: '300px' });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      poster={CRAFT.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label="Keian Luxandor diamond ring turning"
    />
  );
}

/** `photo`: from Admin → Pages → Home Page; it replaces the video. */
export default function OurCraft({ photo }: { photo?: string }) {
  return (
    <section className="craft">
      <div className="craft__frame">
        {CRAFT.video && !photo ? <CraftVideo /> : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo ?? CRAFT.image} alt={CRAFT.title} loading="lazy" />
        )}
      </div>
      <div className="craft__copy">
        <h2>{CRAFT.title}</h2>
        <ol className="craft__steps">
          {CRAFT.steps.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <Link href={CRAFT.cta.to} className="k-arrow">{CRAFT.cta.label} <Icon name="arrowRight" size={16} /></Link>
      </div>
    </section>
  );
}
