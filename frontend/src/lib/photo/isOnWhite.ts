// Is this a product photographed on white? Looks only at the outer edge of the picture.

const SIZE = 32;

/** `pixels`: RGBA values of a SIZE × SIZE picture. True when almost the whole edge is white (a thin chain may cross it). */
export function whiteEdge(pixels: ArrayLike<number>, size = SIZE): boolean {
  let edge = 0;
  let white = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) continue;
      const i = (y * size + x) * 4;
      edge++;
      if (pixels[i + 3] > 250 && Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) >= 244) white++;
    }
  }
  return white / edge >= 0.92;
}

export function isOnWhite(img: HTMLImageElement): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, SIZE, SIZE);
    return whiteEdge(ctx.getImageData(0, 0, SIZE, SIZE).data);
  } catch {
    return false; // a photo from another website can't be checked: show it as it is
  }
}
