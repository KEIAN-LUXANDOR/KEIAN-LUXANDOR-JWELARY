// Product pictures without a background (see-through PNG or WebP) get the same placement on the whole website:
// the piece in the middle with empty space around it. Photos with their own background are not changed.
export interface Box { left: number; top: number; right: number; bottom: number } // parts of the picture, 0 to 1

/** The piece takes at most this much of the square; lying rings are limited by the width, standing ones by the height. */
export const PIECE_WIDTH = 0.7;
export const PIECE_HEIGHT = 0.64;
/** A touch below the middle, so there is room for the shadow without the piece looking high. */
export const PIECE_MIDDLE = 0.51;

const SOLID = 235; // the soft shadow is more see-through than this

/** Where the piece is, without its shadow; null when the picture has a background (its corners are not see-through). */
export function pieceBox(rgba: Uint8ClampedArray, width: number, height: number): Box | null {
  const alpha = (x: number, y: number) => rgba[(y * width + x) * 4 + 3];
  if ([alpha(0, 0), alpha(width - 1, 0), alpha(0, height - 1), alpha(width - 1, height - 1)].some((a) => a > 60)) return null;
  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (alpha(x, y) < SOLID) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return right < 0 ? null : { left: left / width, top: top / height, right: (right + 1) / width, bottom: (bottom + 1) / height };
}

/** Size and corner of the whole picture (in pixels) on a square of `side`, so the piece has its place. */
export function placeOn(side: number, width: number, height: number, box: Box): { x: number; y: number; width: number; height: number } {
  const [w, h] = [(box.right - box.left) * width, (box.bottom - box.top) * height];
  const scale = Math.min((PIECE_WIDTH * side) / w, (PIECE_HEIGHT * side) / h);
  return {
    x: side / 2 - ((box.left + box.right) / 2) * width * scale,
    y: side * PIECE_MIDDLE - ((box.top + box.bottom) / 2) * height * scale,
    width: width * scale,
    height: height * scale,
  };
}

const canvasOf = (width: number, height: number) => Object.assign(document.createElement('canvas'), { width, height });

/** The picture with the piece in its place on a see-through square, or null when it has a background. */
export function centerPiece(picture: ImageBitmap, side: number): HTMLCanvasElement | null {
  const small = canvasOf(Math.min(600, picture.width), Math.round((Math.min(600, picture.width) / picture.width) * picture.height));
  const look = small.getContext('2d', { willReadFrequently: true });
  look?.drawImage(picture, 0, 0, small.width, small.height);
  const box = look && pieceBox(look.getImageData(0, 0, small.width, small.height).data, small.width, small.height);
  if (!box) return null;

  // The studio's shadow can be cut off at the edge of the picture: let it fade out between the piece and the edge.
  const soft = canvasOf(picture.width, picture.height);
  const s = soft.getContext('2d');
  const square = canvasOf(side, side);
  const out = square.getContext('2d');
  if (!s || !out) return null;
  s.drawImage(picture, 0, 0);
  s.globalCompositeOperation = 'destination-out';
  const [w, h] = [picture.width, picture.height];
  ([[0, 0, box.left * w, 0], [w, 0, box.right * w, 0], [0, 0, 0, box.top * h], [0, h, 0, box.bottom * h]] as const).forEach(([x0, y0, x1, y1]) => {
    if (x0 === x1 && y0 === y1) return;
    const fade = s.createLinearGradient(x0, y0, x1, y1);
    fade.addColorStop(0, 'rgba(0,0,0,1)');
    fade.addColorStop(0.9, 'rgba(0,0,0,0)');
    s.fillStyle = fade;
    s.fillRect(Math.min(x0, x1), Math.min(y0, y1), x0 === x1 ? w : Math.abs(x1 - x0), y0 === y1 ? h : Math.abs(y1 - y0));
  });
  const place = placeOn(side, w, h, box);
  out.imageSmoothingQuality = 'high';
  out.drawImage(soft, place.x, place.y, place.width, place.height);
  return square;
}
