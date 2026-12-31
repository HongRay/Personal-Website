import { Ctx, hash, Ramp, rect } from './draw';

const LEAF = ['#193a54', '#206061', '#269468', '#58bd57', '#a4dc54', '#e4f883'];
const BLOSSOM = ['#653360', '#b04477', '#e15d8b', '#ff91aa', '#ffbfb7', '#fff4d9'];
const HONEY = ['#673551', '#9e4243', '#d86534', '#ff9436', '#ffcc45', '#ffef8d'];
const BARK = ['#392039', '#663148', '#954848', '#c87b4e', '#edab60'];

function oval(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  for (let row = -h; row < h; row++) {
    const half = Math.round(w * Math.sqrt(1 - ((row + 0.5) / h) ** 2));
    rect(ctx, x - half, y + row, half * 2, 1, color);
  }
}

/** A bough is made of overlapping clusters. Give the tips their own lit edge
 * and leave broad shaded areas between the clusters for the smaller leaves.
 */
function foliage(ctx: Ctx, x: number, y: number, r: number, ramp: Ramp, seed: number) {
  oval(ctx, x, y + 1, r + 1, Math.round(r * 0.72), ramp[0]);
  oval(ctx, x, y, r, Math.round(r * 0.72), ramp[1]);
  for (let row = 0; row < 3; row++) {
    const count = 4 - row;
    for (let i = 0; i < count; i++) {
      const size = Math.ceil(r * (0.3 + hash(row, i, seed + 12) * 0.13));
      const cx = x + Math.round((i - (count - 1) / 2) * r * 0.5);
      const cy = y + Math.round(r * (0.34 - row * 0.42) + size * (hash(i, row, seed) - 0.5) * 1.05);
      const tone = row + 1;
      if (row === 0) oval(ctx, cx, cy, size + 1, size, ramp[0]);
      oval(ctx, cx, cy - 1, size, size, ramp[tone]);
      oval(ctx, cx + 1, cy - 3, size - 1, Math.ceil(size * 0.67), ramp[tone + 1]);
      for (let j = 0; j < 4; j++) {
        const dx = Math.round((hash(i * 4 + j, row, seed) - 0.5) * size * 1.45);
        const dy = Math.round(hash(j, i, seed + row) * size * 1.5) - 1;
        rect(ctx, cx + dx - 1, cy - dy + 1, 3, 1, ramp[tone]);
        rect(ctx, cx + dx, cy - dy, 3, 1, ramp[tone + 2]);
        rect(ctx, cx + dx + 1, cy - dy - 1, 2, 1, ramp[tone + 2]);
      }
    }
  }
  if (ramp === BLOSSOM) {
    for (let i = 0; i < 6; i++) {
      const bx = x + Math.round((hash(i, 6, seed) - 0.5) * r * 1.6);
      const by = y + Math.round((hash(i, 7, seed) - 0.5) * r);
      rect(ctx, bx - 1, by - 1, 3, 3, ramp[4]);
      rect(ctx, bx - 2, by, 5, 1, ramp[5]);
      rect(ctx, bx, by - 2, 1, 4, ramp[5]);
      rect(ctx, bx, by, 1, 1, '#ff9752');
    }
  }
}

export function vine(ctx: Ctx, x: number, y: number, length: number) {
  for (let i = 0; i < length; i++) {
    const cx = x + Math.round(Math.sin(i / 3));
    rect(ctx, cx, y + i, 1, 1, LEAF[1]);
    if (i % 3 === 0) {
      const side = i % 2 ? -1 : 1;
      rect(ctx, cx + side, y + i, side * 3, 2, LEAF[2]);
      rect(ctx, cx + side, y + i, side * 2, 1, LEAF[4]);
    }
  }
}

export function orchardTree(ctx: Ctx, x: number, g: number, h: number, seed: number, kind: 'spring' | 'summer' | 'autumn') {
  const ramp = kind === 'spring' ? BLOSSOM : kind === 'summer' ? LEAF : HONEY;
  const r = Math.round(h * 0.22);
  const fork = Math.round(h * 0.3);
  // Roots, a curved trunk and two branches for the lower boughs.
  for (let i = 0; i < h * 0.72; i++) {
    const bend = Math.round(Math.sin(i / h * 11) * (seed % 2 ? 1 : -1) * h * 0.035);
    const half = Math.round(h * 0.06 + Math.max(0, 8 - i) ** 2 * 0.13);
    const left = x + bend - half;
    rect(ctx, left, g - i, half * 2 + 1, 1, BARK[0]);
    rect(ctx, left + 1, g - i, half * 2 - 1, 1, BARK[1]);
    rect(ctx, left + half, g - i, half, 1, BARK[2]);
    rect(ctx, left + half * 2 - 2, g - i, 2, 1, BARK[3]);
    if (i < fork) continue;
    const dx = Math.round(Math.sqrt((i - fork) * h * 0.23));
    for (const side of [-1, 1]) {
      rect(ctx, x + dx * side - 3, g - i, 7, 1, BARK[0]);
      rect(ctx, x + dx * side - 2, g - i, 5, 1, BARK[side > 0 ? 2 : 1]);
    }
  }
  const y = g - Math.round(h * 0.57);
  const lean = Math.round((hash(seed, 5) - 0.5) * r);
  for (const side of [-1, 1]) {
    vine(ctx, x + side * Math.round(r * 1.45), y, r + 7);
    vine(ctx, x + side * Math.round(r * 1.72), y, r);
    foliage(ctx, x + side * r, y + side * lean, r, ramp, seed + side);
  }
  foliage(ctx, x + lean, y + 3, r, ramp, seed);
  foliage(ctx, x - Math.round(r / 1.5), y - r - lean, r, ramp, seed + 3);
  foliage(ctx, x + Math.round(r / 1.5), y - r + lean, r, ramp, seed + 4);
  foliage(ctx, x - lean, y - Math.round(r * 1.4), Math.round(r * 0.8), ramp, seed + 5);
}

export function flower(ctx: Ctx, x: number, y: number, color: string) {
  rect(ctx, x, y, 1, 6, LEAF[1]);
  rect(ctx, x - 2, y + 3, 2, 1, LEAF[4]);
  rect(ctx, x + 1, y + 2, 2, 1, LEAF[3]);
  rect(ctx, x - 2, y, 5, 2, color);
  rect(ctx, x - 1, y - 2, 3, 5, color);
  rect(ctx, x, y - 1, 1, 2, '#f88335');
  rect(ctx, x - 1, y - 1, 2, 1, '#ffdc39');
}

/** Layers of ferns and little flowers along the path. */
export function shrub(ctx: Ctx, x: number, g: number, r: number) {
  foliage(ctx, x, g - Math.floor(r / 3), r, LEAF, x);
  if (hash(x, 6) > 0.5) {
    flower(ctx, x - 3, g - 6, '#fff8e2');
    flower(ctx, x + 3, g - 8, hash(x, 7) > 0.5 ? '#ff96ac' : '#fff8e2');
  }
}
