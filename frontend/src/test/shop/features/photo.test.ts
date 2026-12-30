import { expect, it } from 'vitest';
import { whiteEdge } from '@/lib/photo/isOnWhite';

const picture = (at: (x: number, y: number) => number[]) => Array.from({ length: 32 * 32 }, (_, i) => at(i % 32, Math.floor(i / 32))).flat();
const WHITE = [255, 255, 255, 255];

it('only a product on white counts, never a model photo or a see-through one', () => {
  expect(whiteEdge(picture((x, y) => (x > 8 && x < 24 && y > 8 && y < 24 ? [180, 150, 90, 255] : WHITE)))).toBe(true); // ring on white
  expect(whiteEdge(picture((x, y) => (y < 20 && (x === 10 || x === 22) ? [180, 150, 90, 255] : WHITE)))).toBe(true); // chain leaves at the top
  expect(whiteEdge(picture(() => [205, 170, 150, 255]))).toBe(false); // hand fills the photo
  expect(whiteEdge(picture((x, y) => (y > 14 && x > 6 && x < 26 ? [205, 170, 150, 255] : WHITE)))).toBe(false); // model in front of a white wall
  expect(whiteEdge(picture(() => [0, 0, 0, 0]))).toBe(false); // see-through: the grey shows by itself
});
