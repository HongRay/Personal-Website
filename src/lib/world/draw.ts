/** Low-level pixel helpers shared by everything that paints the realm. */
export type Ctx = CanvasRenderingContext2D;
export type Ramp = readonly string[];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x: number, y: number) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

/** Stable pseudo-random number in [0, 1) for a pair of integers. */
export function hash(x: number, y = 0, seed = 1) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function createSurface(width: number, height: number): [HTMLCanvasElement, Ctx] {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixRgb = (a: number[], b: number[], t: number): [number, number, number] => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t),
];
export const rgbCss = (c: number[], a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/** Lit-from-the-left masonry with staggered courses and a dithered shadow side. */
export function bricks(ctx: Ctx, x: number, y: number, w: number, h: number, ramp: Ramp) {
  const [dark, shade, base, light, bright] = ramp;
  rect(ctx, x, y, w, h, base);
  for (let row = 0; row * 6 < h; row++) {
    const ry = y + row * 6;
    rect(ctx, x, ry + 5, w, Math.min(1, h - row * 6 - 5), shade);
    for (let bx = row % 2 ? -5 : 0; bx < w; bx += 11) {
      if (bx + 10 > 0 && bx + 10 < w) rect(ctx, x + bx + 10, ry, 1, Math.min(5, h - row * 6), shade);
      const r = hash(bx + x, ry, 3);
      const left = Math.max(0, bx);
      const right = Math.min(w, bx + 10);
      if (r > 0.78) rect(ctx, x + left, ry, right - left, Math.min(1, h - row * 6), light);
      else if (r < 0.14) rect(ctx, x + left, ry, right - left, Math.min(5, h - row * 6), shade);
    }
  }
  const side = Math.min(10, w >> 2);
  ctx.fillStyle = dark;
  for (let sy = 0; sy < h; sy++)
    for (let sx = 0; sx < side; sx++)
      if (bayer(x + sx, y + sy) < (sx + 1) / (side + 3)) ctx.fillRect(x + w - side + sx, y + sy, 1, 1);
  rect(ctx, x, y, 1, h, light);
  rect(ctx, x, y, w, 1, bright);
}

export function battlements(ctx: Ctx, x: number, y: number, w: number, ramp: Ramp) {
  for (let i = 0; i + 6 <= w; i += 10) {
    rect(ctx, x + i, y - 6, 6, 6, ramp[2]);
    rect(ctx, x + i, y - 6, 6, 1, ramp[4]);
    rect(ctx, x + i, y - 6, 1, 6, ramp[3]);
    rect(ctx, x + i + 5, y - 5, 1, 5, ramp[1]);
  }
}

/** A rounded doorway or window. */
export function arch(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string, trim?: string) {
  const r = w / 2;
  const half = (row: number) => (row >= r ? r : Math.sqrt(r * r - (r - row - 0.5) ** 2));
  for (let row = 0; row < h; row++) {
    const s = Math.round(half(row));
    if (trim) rect(ctx, x + r - s - 1, y + row, s * 2 + 2, 1, trim);
    rect(ctx, x + r - s, y + row, s * 2, 1, fill);
  }
  if (trim) rect(ctx, x + r - 2, y - 1, 4, 1, trim);
}

/** Pitched roof with rows of tiles. */
export function roof(ctx: Ctx, cx: number, y: number, halfWidth: number, h: number, ramp: Ramp) {
  for (let row = 0; row < h; row++) {
    const s = Math.round(((row + 1) / h) * halfWidth);
    rect(ctx, cx - s, y + row, s * 2, 1, row % 4 === 3 ? ramp[0] : ramp[1]);
    rect(ctx, cx - s, y + row, Math.max(1, Math.round(s * 0.7)), 1, row % 4 === 3 ? ramp[1] : ramp[2]);
    rect(ctx, cx - s, y + row, 2, 1, ramp[3]);
  }
}

export function ball(ctx: Ctx, cx: number, cy: number, r: number, ramp: Ramp, seed = 1) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y) / r;
      if (d > 1 - hash(x + 50, y + 50, seed) * 0.12) continue;
      const light = 0.62 - (x * 0.42 + y * 0.62) / r;
      const step = Math.floor(light * (ramp.length - 1) + bayer(cx + x, cy + y) * 0.9);
      rect(ctx, cx + x, cy + y, 1, 1, ramp[Math.max(0, Math.min(ramp.length - 1, step))]);
    }
}
