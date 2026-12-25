import { arch, ball, bayer, bricks, createSurface, Ctx, hash, Ramp, rect, roof } from '../draw';
import { keep } from './academy-sprites';
import type { SceneFrame } from './scene';

/** The campus on the far layer: a domed library, a teaching hall and a clock tower. */
const STONE: Ramp = ['#6d6478', '#8d8294', '#b3a6ad', '#d0c4c2', '#ece2d6'];
const COPPER: Ramp = ['#1d4a50', '#2c6b6a', '#459187', '#74bda5', '#b5e2c4'];
const TILES: Ramp = ['#4d2836', '#74394a', '#9c5358', '#c67d70'];
const LEAVES: Ramp = ['#17402f', '#24603c', '#3d8346', '#6aa84f', '#a5cf65'];
const GLASS = '#2c3057';

const LIBRARY = -74;
const CLOCK = 108;

/** Panes that light up after dark. */
const PANES: [dx: number, dy: number, w: number, h: number][] = [
  ...[-28, -14, 0, 14, 28].map((dx): [number, number, number, number] => [LIBRARY + dx - 3, -42, 6, 24]),
  ...[-15, -5, 5, 15].map((dx): [number, number, number, number] => [LIBRARY + dx - 1, -73, 3, 6]),
  ...[0, 1, 2, 3].flatMap((row) =>
    Array.from({ length: 13 }, (_, i): [number, number, number, number] => [-20 + i * 11, -91 + row * 22, 5, 11])),
  ...[-118, -100].map((dy): [number, number, number, number] => [CLOCK - 2, dy, 4, 10]),
];
const clear = ([dx, dy]: readonly number[]) => dy < -95 || Math.abs(dx + 2 - CLOCK) > 17;

function dome(ctx: Ctx, cx: number, base: number, r: number, h: number, ramp: Ramp) {
  for (let row = 0; row < h; row++) {
    const s = Math.round(Math.sqrt(1 - ((h - row - 0.5) / h) ** 2) * r);
    for (let dx = -s; dx < s; dx++) {
      const across = (dx + 0.5) / Math.max(1, s);
      const rib = Math.abs(Math.sin(Math.asin(across) * 4)) < 0.16 ? -0.2 : 0;
      const light = 0.62 - across * 0.45 - (row / h) * 0.15 + rib;
      const step = Math.floor(light * (ramp.length - 1) + bayer(cx + dx, row));
      rect(ctx, cx + dx, base - h + row, 1, 1, ramp[Math.max(0, Math.min(ramp.length - 1, step))]);
    }
  }
}

function tree(ctx: Ctx, x: number, g: number, h: number, seed: number) {
  rect(ctx, x - 1, g - h * 0.5, 3, h * 0.5, '#3d2517');
  rect(ctx, x - 1, g - h * 0.5, 1, h * 0.5, '#5c3a22');
  const r = Math.round(h * 0.27);
  ball(ctx, x + r - 3, Math.round(g - h * 0.5), r - 2, LEAVES, seed);
  ball(ctx, x - r + 3, Math.round(g - h * 0.52), r - 2, LEAVES, seed + 1);
  ball(ctx, x, Math.round(g - h * 0.72), r, LEAVES, seed + 2);
}

export function paintCampus(ctx: Ctx, cx: number, ground: number) {
  const g = ground + 3;
  // Teaching hall.
  bricks(ctx, cx - 26, g - 98, 158, 98, STONE);
  rect(ctx, cx - 29, g - 101, 161, 3, STONE[4]);
  rect(ctx, cx - 29, g - 98, 161, 1, STONE[0]);
  for (let row = 0; row < 8; row++) {
    rect(ctx, cx - 26 + row, g - 109 + row, 158 - row, 1, row % 4 === 3 ? TILES[0] : TILES[1]);
    rect(ctx, cx - 26 + row, g - 109 + row, 60, 1, row % 4 === 3 ? TILES[1] : TILES[2]);
  }
  // Clock tower.
  const t = cx + CLOCK;
  bricks(ctx, t - 13, g - 148, 26, 148, STONE);
  rect(ctx, t - 15, g - 150, 30, 3, STONE[4]);
  rect(ctx, t - 15, g - 124, 30, 2, STONE[3]);
  roof(ctx, t, g - 176, 16, 26, TILES);
  rect(ctx, t, g - 183, 1, 8, '#e0b04a');
  for (let y = -8; y <= 8; y++) {
    const s = Math.round(Math.sqrt(72 - y * y));
    rect(ctx, t - s, g - 137 + y, s * 2, 1, STONE[0]);
    const inner = Math.round(Math.sqrt(Math.max(0, 48 - y * y)));
    rect(ctx, t - inner, g - 137 + y, inner * 2, 1, '#fff4d6');
  }
  rect(ctx, t - 1, g - 142, 1, 6, '#3a3050');
  rect(ctx, t - 1, g - 137, 5, 1, '#3a3050');

  // Library: steps, columns, pediment, drum and copper dome.
  const l = cx + LIBRARY;
  bricks(ctx, l - 40, g - 54, 80, 54, STONE);
  bricks(ctx, l - 22, g - 80, 44, 16, STONE);
  rect(ctx, l - 25, g - 82, 50, 3, STONE[4]);
  dome(ctx, l, g - 82, 23, 25, COPPER);
  rect(ctx, l - 4, g - 114, 8, 8, STONE[3]);
  rect(ctx, l + 1, g - 114, 3, 8, STONE[1]);
  rect(ctx, l - 1, g - 113, 2, 6, GLASS);
  dome(ctx, l, g - 114, 5, 5, COPPER);
  rect(ctx, l, g - 125, 1, 6, '#e0b04a');
  for (let row = 0; row < 11; row++) {
    const s = Math.round(((row + 1) / 11) * 44);
    rect(ctx, l - s, g - 65 + row, s * 2, 1, row === 10 ? STONE[1] : STONE[3]);
    if (row > 2 && row < 9) rect(ctx, l - s + 7, g - 65 + row, s * 2 - 14, 1, STONE[2]);
    rect(ctx, l - s, g - 65 + row, 3, 1, STONE[4]);
  }

  for (const pane of PANES.filter(clear)) {
    const [dx, dy, w, h] = pane;
    rect(ctx, cx + dx - 1, g + dy - 1, w + 2, h + 2, STONE[0]);
    if (w > 5) arch(ctx, cx + dx, g + dy, w, h, GLASS);
    else rect(ctx, cx + dx, g + dy, w, h, GLASS);
    rect(ctx, cx + dx, g + dy + 1, 1, Math.min(4, h - 2), '#7a8fc0');
  }
  for (const dx of [-37, -21, -7, 7, 21, 35]) {
    rect(ctx, l + dx - 2, g - 53, 5, 49, STONE[3]);
    rect(ctx, l + dx - 2, g - 53, 1, 49, STONE[4]);
    rect(ctx, l + dx + 2, g - 53, 1, 49, STONE[1]);
    rect(ctx, l + dx - 3, g - 54, 7, 2, STONE[4]);
  }
  for (let i = 0; i < 3; i++) rect(ctx, l - 44 - i * 2, g - 6 + i * 2, 88 + i * 4, 2, i % 2 ? STONE[2] : STONE[3]);

  tree(ctx, cx - 122, g, 46, 3);
  tree(ctx, cx - 24, g, 50, 7);
}

function litPanes() {
  const [canvas, ctx] = createSurface(264, 130);
  PANES.filter(clear).forEach(([dx, dy, w, h], i) => {
    if (hash(i, 5, 95) < 0.3) return;
    rect(ctx, 132 + dx, 130 + dy + 1, w, h - 1, '#e8b25a');
    rect(ctx, 132 + dx, 130 + dy + 1, 1, h - 1, '#ffdf94');
    rect(ctx, 132 + dx, 130 + dy + (h >> 1), w, 1, '#80563c');
  });
  return canvas;
}

/** Study lights across the campus after dark. */
export function campusLights({ ctx, backdropX, g, night, glow }: SceneFrame) {
  if (night < 0.05) return;
  ctx.globalAlpha = night * 0.85;
  ctx.drawImage(keep('campusLights', litPanes), backdropX - 132, g + 3 - 130);
  ctx.globalAlpha = 1;
  glow(backdropX + CLOCK, g - 134, 16, '#ffe2a0', 0.2 * night);
}
