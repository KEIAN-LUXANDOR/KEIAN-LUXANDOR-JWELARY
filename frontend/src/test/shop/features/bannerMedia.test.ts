import { expect, it } from 'vitest';
import { bannerMedia, videoAddress } from '@/lib/shop/bannerMedia';

it('reads photos, videos and their cover from one address', () => {
  expect(bannerMedia('/media/a.webp')).toEqual({ photo: '/media/a.webp' });
  expect(bannerMedia(videoAddress('/media/b.mp4', '/media/a.webp'))).toEqual({ video: '/media/b.mp4', photo: '/media/a.webp' });
  expect(bannerMedia(videoAddress('/media/b.webm'))).toEqual({ video: '/media/b.webm', photo: undefined });
  expect(bannerMedia('')).toEqual({});
});
