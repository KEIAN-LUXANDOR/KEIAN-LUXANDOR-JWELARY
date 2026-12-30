// Uploads from the admin. Backend: POST /api/admin/media (one "file", and "name" = style number for product photos) → { url: "/media/….webp", mediaType }.
// Photos: JPG, PNG, WebP (15 MB). Videos: MP4, WebM (100 MB). The backend checks the file's real contents.
import { videoAddress } from '@/lib/shop/bannerMedia';
import { centerPiece } from '@/lib/admin/products/centerPiece';
import { errorText } from './errorText';

export interface UploadedMedia {
  url: string;
  mediaType: 'IMAGE' | 'VIDEO';
}

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const VIDEO_ACCEPT = 'video/mp4,video/webm';

const MB = 1024 * 1024;
const MAX_IMAGE_UPLOAD = 15 * MB;
const MAX_VIDEO_UPLOAD = 100 * MB;
/** Longest side of a stored photo: sharp in the full-screen viewer with zoom, still quick to load. */
const MAX_SIDE = 2400;

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/**
 * Makes a photo ready for the website: at most 2400 px, WebP (see-through PNGs stay see-through),
 * turned the right way up and without the camera's hidden data (such as the place it was taken).
 */
async function preparePhoto(file: File, product: boolean): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This photo can’t be opened. Save it as JPG, PNG or WebP and try again (iPhone HEIC photos: export as JPG).');
  }
  // A product without a background: always the same place in the picture.
  const centered = product ? centerPiece(bitmap, Math.min(MAX_SIDE, Math.max(bitmap.width, bitmap.height))) : null;
  if (centered) {
    bitmap.close();
    const blob = await toBlob(centered, 'image/webp', 0.9);
    if (blob) return blob;
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let blob = await toBlob(canvas, 'image/webp', 0.9);
  // Browsers that can't make WebP return a PNG: use JPG for camera photos, which is far smaller.
  if (blob?.type !== 'image/webp' && file.type === 'image/jpeg') blob = await toBlob(canvas, 'image/jpeg', 0.9);
  if (!blob) return file;
  // Already small and optimised (not a camera JPG): keep the original.
  return scale === 1 && file.type !== 'image/jpeg' && file.size <= blob.size ? file : blob;
}

function send(body: Blob, fileName: string, onProgress?: (percent: number) => void, name?: string): Promise<UploadedMedia> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('file', body, fileName);
    if (name) form.append('name', name);
    const xhr = new XMLHttpRequest(); // fetch can't report upload progress
    xhr.open('POST', '/api/admin/media');
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error('The upload was interrupted. Check the connection and try again.'));
    xhr.onload = () => {
      if (xhr.status === 201) resolve(JSON.parse(xhr.responseText) as UploadedMedia);
      else if (xhr.status === 401) reject(new Error('You are signed out. Sign in again, then upload.'));
      else if (xhr.status === 404 || xhr.status === 405) reject(new Error('The backend has no upload yet: restart it with the latest code.'));
      else reject(new Error(errorText(new Error(xhr.responseText || `Upload failed (${xhr.status})`))));
    };
    xhr.send(form);
  });
}

/**
 * Uploads one photo or video and returns its website address.
 * `name`: a product's style number. The backend numbers the files: KL-RNG-101-1.webp, KL-RNG-101-2.webp …
 */
export async function uploadMedia(file: File, onProgress?: (percent: number) => void, name?: string): Promise<UploadedMedia> {
  if (file.type.startsWith('video/')) {
    if (file.size > MAX_VIDEO_UPLOAD) throw new Error('The video is too large (at most 100 MB).');
    return send(file, file.name, onProgress, name);
  }
  const photo = await preparePhoto(file, Boolean(name));
  if (photo.size > MAX_IMAGE_UPLOAD) throw new Error('The photo is too large (at most 15 MB).');
  return send(photo, file.name, onProgress, name);
}

/** Uploads a photo, or a video with a cover picture from its start; returns one address (lib/shop/bannerMedia.ts). */
export async function uploadBanner(file: File, onProgress?: (percent: number) => void): Promise<string> {
  if (!file.type.startsWith('video/')) return (await uploadMedia(file, onProgress)).url;
  const cover = await videoCover(file);
  const picture = cover ? (await uploadMedia(cover)).url : undefined;
  return videoAddress((await uploadMedia(file, onProgress)).url, picture);
}

/** A cover picture from the start of a video, or null when the browser can't read the video. */
export async function videoCover(file: File): Promise<File | null> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  try {
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('timeout')), 8000);
      video.onerror = () => reject(new Error('unreadable'));
      video.onloadeddata = () => {
        video.onseeked = () => {
          window.clearTimeout(timer);
          resolve();
        };
        video.currentTime = Math.min(0.5, (video.duration || 1) / 2);
      };
      video.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const blob = await toBlob(canvas, 'image/png', 1);
    return blob ? new File([blob], 'cover.png', { type: 'image/png' }) : null;
  } catch {
    return null;
  } finally {
    video.removeAttribute('src');
    URL.revokeObjectURL(url);
  }
}
