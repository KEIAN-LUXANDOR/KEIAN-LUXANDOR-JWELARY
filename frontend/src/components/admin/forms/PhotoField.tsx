'use client';

import { useEffect, useRef, useState } from 'react';
import Button from '@/components/admin/buttons/Button';
import { TextField } from './Field';
import { bannerMedia } from '@/lib/shop/bannerMedia';
import { IMAGE_ACCEPT, uploadBanner, uploadMedia, VIDEO_ACCEPT } from '@/lib/api/admin/media';
import { errorText } from '@/lib/api/admin/errorText';

interface PhotoFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  error?: string;
  hint?: string;
  full?: boolean;
  placeholder?: string;
  /** File name on the website, numbered by the backend. Empty = random. */
  name?: string;
  /** Also accept a video (banners). */
  video?: boolean;
  /** Told when an upload starts and ends, so the form can hold its Save button. */
  onBusy?: (busy: boolean) => void;
}

/** One picture: upload it from the computer, or type its address. Shows a small preview. */
export default function PhotoField({ id, label, value, onChange, error, hint, full, placeholder, video = false, name, onBusy }: PhotoFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [failed, setFailed] = useState('');
  // The form may re-render while uploading: always report to its newest onChange, so other edits aren't lost.
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setFailed('');
    setProgress(0);
    onBusy?.(true);
    try {
      latest.current(video ? await uploadBanner(file, setProgress) : (await uploadMedia(file, setProgress, name)).url);
    } catch (e) {
      setFailed(errorText(e));
    } finally {
      setProgress(null);
      onBusy?.(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className={`photo-field ${full ? 'field--full' : ''}`}>
      <span className="photo-field__preview">{bannerMedia(value).photo ? <img src={bannerMedia(value).photo} alt="" /> : <span aria-hidden="true">◇</span>}</span>
      <div className="photo-field__main">
        <TextField id={id} label={label} value={value} onChange={(e) => onChange(e.target.value.trim())} error={failed || error} hint={hint} placeholder={placeholder} />
        <input ref={input} type="file" accept={video ? `${IMAGE_ACCEPT},${VIDEO_ACCEPT}` : IMAGE_ACCEPT} hidden aria-label={`Upload: ${label}`} onChange={(e) => void upload(e.target.files?.[0])} />
        <span className="row-actions">
          <Button variant="secondary" size="sm" disabled={progress !== null} onClick={() => input.current?.click()}>
            {progress === null ? (value ? 'Upload another' : 'Upload from computer') : `Uploading… ${progress}%`}
          </Button>
          {value && progress === null && (
            <Button variant="ghost" size="sm" onClick={() => onChange('')}>
              Remove
            </Button>
          )}
        </span>
      </div>
    </div>
  );
}
