import { describe, expect, it } from 'vitest';
import { colorInAddress, forWebsite, readFileName, storedName, styleNumberIn } from '@/lib/admin/products/mediaFiles';

describe('photo and video names: KLJ001@Y-1.png', () => {
  it('reads the gold color and the number', () => {
    expect(['Y', 'R', 'W', 'S'].map((l) => readFileName(`KLJ001@${l}-2.png`))).toEqual(
      ['Yellow', 'Rose', 'White', 'Silver'].map((color) => ({ label: 'KLJ001', color, view: 2, isPrivate: false })),
    );
    expect(styleNumberIn(['KLJ001@R-1.png'])).toBe('KLJ001');
    expect(storedName('KLJ001', 'Silver')).toBe('KLJ001-S');
  });

  it('keeps the order: color by color, 2 before 10', () => {
    const names = ['KLJ001@R-1.png', 'KLJ001@Y-10.png', 'KLJ001@S-1.png', 'KLJ001@Y-2.png', 'KLJ001@W-1.png'];
    expect(forWebsite(names.map((name) => ({ name }))).map((f) => f.name)).toEqual(['KLJ001@Y-2.png', 'KLJ001@Y-10.png', 'KLJ001@R-1.png', 'KLJ001@W-1.png', 'KLJ001@S-1.png']);
  });

  it('reads the color from a pasted link', () => {
    expect(colorInAddress('https://shop.blob.core.windows.net/products/KLJ001@R-1.png')).toBe('Rose');
    expect(colorInAddress(' https://shop.blob.core.windows.net/products/KLJ001%40S-3.mp4?sv=1 ')).toBe('Silver');
    expect(colorInAddress('/media/KLJ001-W-2.webp')).toBe('White');
    expect(colorInAddress('https://example.com/ring-side.webp')).toBeNull();
    expect(colorInAddress('https://example.com/100%-ring.webp')).toBeNull();
  });
});
