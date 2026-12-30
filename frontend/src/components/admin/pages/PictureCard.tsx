'use client';

import { useEffect, useRef, useState } from 'react';
import Button from '@/components/admin/buttons/Button';
import { bannerMedia } from '@/lib/shop/bannerMedia';
import { IMAGE_ACCEPT, uploadBanner, uploadMedia, VIDEO_ACCEPT } from '@/lib/api/admin/media';
import { errorText } from '@/lib/api/admin/errorText';
import type { PicturePlace } from '@/lib/shop/siteImages';

interface PictureCardProps {
  place: PicturePlace;
  /** The chosen picture; '' = the website's own one. */
  value: string;
  onChange: (url: string) => void;
  /** Told when an upload starts (+1) and ends (−1), so the page can hold its Save button. */
  onUploading: (step: 1 | -1) => void;
  /** Text of the button that takes the chosen picture away. */
  resetLabel?: string;
  /** Also accept a video (the home banner). */
  video?: boolean;
}

/** One picture of the website: what it shows now, a button to change it and a button to go back. */
export default function PictureCard({ place, value, onChange, onUploading, resetLabel = 'Use original', video = false }: PictureCardProps) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [failed, setFailed] = useState('');
  const latest = useRef(onChange); // the page may re-render while uploading
  useEffect(() => {
    latest.current = onChange;
  });

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setFailed('');
    setProgress(0);
    onUploading(1);
    try {
      latest.current(video ? await uploadBanner(file, setProgress) : (await uploadMedia(file, setProgress)).url);
    } catch (e) {
      setFailed(errorText(e));
    } finally {
      setProgress(null);
      onUploading(-1);
      if (input.current) input.current.value = '';
    }
  };

  const shown = value || place.original;
  const media = video ? bannerMedia(shown) : { photo: shown };
  const what = video ? 'photo or video' : 'picture';
  return (
    <div className="picture-card">
      <span className="picture-card__photo" style={{ aspectRatio: place.ratio }}>
        {media.video ? (
          <video src={media.video} poster={media.photo} muted loop autoPlay playsInline aria-label={`${place.label} now`} />
        ) : media.photo ? (
           
          <img src={media.photo} alt={`${place.label} now`} />
        ) : (
          <span className="muted">No {what} yet</span>
        )}
      </span>
      <strong>{place.label}</strong>
      <span className="muted picture-card__hint">{place.hint}</span>
      <input ref={input} type="file" accept={video ? `${IMAGE_ACCEPT},${VIDEO_ACCEPT}` : IMAGE_ACCEPT} hidden aria-label={`Upload: ${place.label}`} onChange={(e) => void upload(e.target.files?.[0])} />
      <span className="row-actions">
        <Button variant="secondary" size="sm" disabled={progress !== null} onClick={() => input.current?.click()}>
          {progress === null ? `${shown ? 'Change' : 'Add'} ${what}` : `Uploading… ${progress}%`}
        </Button>
        {value && progress === null && (
          <Button variant="ghost" size="sm" onClick={() => onChange('')}>
            {resetLabel}
          </Button>
        )}
      </span>
      {failed && <span className="field-error" role="alert">{failed}</span>}
    </div>
  );
}
