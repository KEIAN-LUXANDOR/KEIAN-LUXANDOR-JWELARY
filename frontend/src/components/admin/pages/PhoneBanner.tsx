'use client';

import { useState } from 'react';
import PictureCard from './PictureCard';
import { bannerMedia } from '@/lib/shop/bannerMedia';
import type { PicturePlace } from '@/lib/shop/siteImages';

interface PhoneBannerProps {
  place: PicturePlace;
  /** The phone's own photo or video; '' = the same as on the computer. */
  value: string;
  /** What a phone shows when it has none of its own. */
  automatic?: string;
  onChange: (url: string) => void;
  onUploading: (step: 1 | -1) => void;
}

/** The banner on phones: the computer one by itself, or its own photo or video. */
export default function PhoneBanner({ place, value, automatic, onChange, onUploading }: PhoneBannerProps) {
  const [own, setOwn] = useState(Boolean(value));
  const [last, setLast] = useState(value); // comes back when the admin switches to "own" again
  const auto = bannerMedia(automatic);

  const choose = (next: boolean) => {
    setOwn(next);
    if (next) onChange(last);
    else {
      setLast(value);
      onChange('');
    }
  };

  return (
    <div className="phone-banner">
      <fieldset className="phone-banner__choice">
        <legend>On phones</legend>
        <label>
          <input type="radio" name="phone-banner" checked={!own} onChange={() => choose(false)} />
          <span>
            Automatic <span className="muted">The computer banner is used and cut to fit</span>
          </span>
        </label>
        <label>
          <input type="radio" name="phone-banner" checked={own} onChange={() => choose(true)} />
          <span>
            Choose manually <span className="muted">Another photo or video for phones</span>
          </span>
        </label>
      </fieldset>
      {own ? (
        <PictureCard place={{ ...place, original: undefined }} value={value} onChange={onChange} onUploading={onUploading} resetLabel="Remove" video />
      ) : (
        <div className="picture-card">
          <span className="picture-card__photo" style={{ aspectRatio: place.ratio }}>
            {auto.video ? (
              <video src={auto.video} poster={auto.photo} muted loop autoPlay playsInline aria-label="Phone banner now" />
            ) : (
               
              auto.photo && <img src={auto.photo} alt="Phone banner now" />
            )}
          </span>
          <strong>{place.label}</strong>
          <span className="muted picture-card__hint">Changes together with the computer banner. Only the middle of it shows on a phone.</span>
        </div>
      )}
    </div>
  );
}
