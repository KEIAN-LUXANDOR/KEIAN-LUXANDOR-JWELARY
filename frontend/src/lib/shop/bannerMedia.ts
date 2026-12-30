// A banner is a photo or a video. Both are kept as one address, so they fit in the same field:
//   photo   /media/a.webp
//   video   /media/b.mp4#cover=/media/a.webp   (the part after # is never sent to the server)
// The cover is the still picture shown until the video plays, and to visitors who don't want movement.

export interface BannerMedia {
  /** The photo, or the video's cover. */
  photo?: string;
  video?: string;
}

const MARK = '#cover=';

export function bannerMedia(address?: string | null): BannerMedia {
  if (!address) return {};
  const [file, cover] = address.split(MARK);
  return /\.(mp4|webm)$/i.test(file) ? { video: file, photo: cover || undefined } : { photo: address };
}

export const videoAddress = (video: string, cover?: string): string => (cover ? `${video}${MARK}${cover}` : video);
