'use client';

import { useRef, useState } from 'react';
import Button from '@/components/admin/buttons/Button';
import { IMAGE_ACCEPT, VIDEO_ACCEPT, uploadMedia, videoCover } from '@/lib/api/admin/media';
import { droppedFiles, forWebsite, isHeavyVideo, readFileName, storedName, styleNumberIn, type FileColor } from '@/lib/admin/products/mediaFiles';
import { errorText } from '@/lib/api/admin/errorText';

export interface AddedMedia {
  url: string;
  mediaType: 'IMAGE' | 'VIDEO';
  /** Cover picture, made from the video. */
  cover?: string;
  /** Read from the file name (…@R-…). */
  color: FileColor | null;
}

/**
 * Drop photos, videos or a whole product folder here, or choose them. Color and order come from the file names (mediaFiles.ts);
 * 3D files and drawings are left out. Stored as `name`-1, or `name`-R-1 for a rose gold photo.
 */
export default function MediaDropzone({ name: sku, firstColor, onName, onAdd, onBusy }: { name: string; firstColor?: FileColor | null; onName: (name: string) => void; onAdd: (item: AddedMedia) => void; onBusy: (busy: boolean) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const folder = useRef<HTMLInputElement>(null);
  const [heavy, setHeavy] = useState<string[]>([]);
  const [left, setLeft] = useState(0); // private files that were left out
  const [over, setOver] = useState(false);
  const [status, setStatus] = useState<{ index: number; count: number; percent: number } | null>(null);
  const [failed, setFailed] = useState<string[]>([]);

  const uploadAll = async (chosen: File[]) => {
    if (!chosen.length || status) return;
    const files = forWebsite(chosen, firstColor);
    setLeft(chosen.filter((f) => f.name !== 'Thumbs.db').length - files.length);
    setHeavy(files.filter(isHeavyVideo).map((f) => `${f.name} (${Math.round(f.size / 1048576)} MB)`));
    const name = sku || styleNumberIn(files.map((f) => f.name));
    if (!name) {
      setFailed(['Enter the Style # (SKU) at the top first: the photos get their names from it.']);
      if (input.current) input.current.value = '';
      if (folder.current) folder.current.value = '';
      return;
    }
    if (!sku) onName(name);
    const problems: string[] = [];
    setFailed([]);
    onBusy(true);
    for (const [i, file] of files.entries()) {
      const show = (percent: number) => setStatus({ index: i + 1, count: files.length, percent });
      const { color } = readFileName(file.name);
      show(0);
      try {
        const media = await uploadMedia(file, show, storedName(name, color));
        let cover: string | undefined;
        if (media.mediaType === 'VIDEO') {
          // The cover is a bonus: a video without one still works.
          const picture = await videoCover(file);
          if (picture) cover = (await uploadMedia(picture, undefined, `${name}-cover`).catch(() => null))?.url;
        }
        onAdd({ url: media.url, mediaType: media.mediaType, cover, color });
      } catch (e) {
        problems.push(`${file.name}: ${errorText(e)}`);
      }
    }
    setFailed(problems);
    setStatus(null);
    onBusy(false);
    if (input.current) input.current.value = '';
    if (folder.current) folder.current.value = '';
  };

  return (
    <div
      className={`dropzone ${over ? 'is-over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void droppedFiles(e.dataTransfer).then(uploadAll);
      }}
    >
      <input ref={input} type="file" multiple accept={`${IMAGE_ACCEPT},${VIDEO_ACCEPT}`} hidden aria-label="Upload photos and videos" onChange={(e) => void uploadAll([...(e.target.files ?? [])])} />
      <input ref={folder} type="file" multiple hidden aria-label="Upload a product folder" {...{ webkitdirectory: '' }} onChange={(e) => void uploadAll([...(e.target.files ?? [])])} />
      <p className="dropzone__title" role="status">
        {status ? `Uploading ${status.index} of ${status.count}… ${status.percent}%` : 'Drop photos, videos or the product folder here'}
      </p>
      {status ? (
        <progress className="dropzone__bar" max={100} value={status.percent} aria-label="Upload progress" />
      ) : (
        <span className="row-actions" style={{ gap: 8 }}>
          <Button variant="secondary" size="sm" onClick={() => input.current?.click()}>
            Choose from computer
          </Button>
          <Button variant="secondary" size="sm" onClick={() => folder.current?.click()}>
            Choose product folder
          </Button>
        </span>
      )}
      <p className="field__hint">Photos: JPG, PNG or WebP. Videos: MP4 or WebM, up to 100 MB. Large photos are made smaller automatically. The website names the files itself: {sku || 'SKU'}-Y-1, {sku || 'SKU'}-R-1 …</p>
      {heavy.length > 0 && <p className="alert alert--warning">Heavy video, slow for customers: {heavy.join(', ')}. Best under 10 MB.</p>}
      {left > 0 && <p className="field__hint">{left} private file{left === 1 ? '' : 's'} left out (3D files, drawings, design sheet).</p>}
      {failed.length > 0 && (
        <ul className="dropzone__errors" role="alert">
          {failed.map((f) => (
            <li key={f} className="field-error">
              {f}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
