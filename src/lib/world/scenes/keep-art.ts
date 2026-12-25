import { bayer, Ctx, hash, Ramp, rect } from '../draw';

/** Pieces the exchange is built from. */
export const LIME: Ramp = ['#5d5a76', '#8d879d', '#bab1ba', '#ded3cc', '#fbf3e2'];
const BRONZE: Ramp = ['#4a2912', '#8a5420', '#c98a2e', '#f2c052', '#fff0b0'];
const INK = '#1a1730';

export const UP = ['#0d6b52', '#24c38f', '#9affdc'] as const;
export const DOWN = ['#7c1f36', '#e5475f', '#ffb0b4'] as const;
export const SCREEN = '#0b1430';

/** # is metal, o is polished horn, x is a carved line. */
const BULL = [
  '.##......................oo......oo..',
  '#..#....................oo........oo.',
  '#...........########....oo........oo.',
  '#.........############..ooo......ooo.',
  '##......################.oooo..oooo..',
  '.##..####################.ooo##ooo...',
  '..#######################x########...',
  '...####################x############.',
  '...#####################x##########..',
  '...######################x#x####x#...',
  '...######################x########...',
  '...#######################x######x...',
  '...#######################x######x...',
  '...###############.#######x######....',
  '...######.########..#####x########...',
  '...#####....#####...#####x##x##x##...',
  '..#####......####...####..x######....',
  '..####.......####...####...xxxx......',
  '..###........###.....###.............',
  '...##........##......###.............',
  '...##........##......###.............',
  '...###.......###.....####............',
];

const BEAR = [
  '......##....##......',
  '.....####..####.....',
  '.....##########.....',
  '....###########.....',
  '..####.########.....',
  '.##############.....',
  '.#############......',
  '..############......',
  '.....##########.....',
  '#.#.############....',
  '################....',
  '#################...',
  '.################...',
  '....##############..',
  '.....#############..',
  '#.#..#############..',
  '##################..',
  '.#################..',
  '.....##############.',
  '.....##############.',
  '....###############.',
  '....######..#######.',
  '....#####....######.',
  '....#####....#####..',
  '...######...######..',
  '..#######..#######..',
];

/** Casts a silhouette in bronze: lit from the upper left, dark underneath, inked all round. */
function statue(ctx: Ctx, x: number, bottom: number, art: readonly string[]) {
  const h = art.length;
  const w = art[0].length;
  const y = bottom - h;
  const solid = (px: number, py: number) => (art[py]?.[px] ?? '.') !== '.';
  for (let py = -1; py <= h; py++)
    for (let px = -1; px <= w; px++) {
      const mark = art[py]?.[px];
      if (mark === 'x') rect(ctx, x + px, y + py, 1, 1, BRONZE[0]);
      else if (mark === 'o') rect(ctx, x + px, y + py, 1, 1, solid(px, py + 1) ? BRONZE[4] : '#d8b878');
      else if (solid(px, py)) {
        let step = 2.95 - (py / h) * 0.9 + bayer(px, py) * 0.3;
        if (!solid(px, py - 1) || !solid(px - 1, py)) step += 1.1;
        if (!solid(px, py + 1) || !solid(px + 1, py)) step -= 1.3;
        rect(ctx, x + px, y + py, 1, 1, BRONZE[Math.max(0, Math.min(4, Math.floor(step)))]);
      } else if (py < h && (solid(px - 1, py) || solid(px + 1, py) || solid(px, py - 1) || solid(px, py + 1)))
        rect(ctx, x + px, y + py, 1, 1, INK);
    }
}

function plinth(ctx: Ctx, x: number, g: number, w: number, h: number) {
  rect(ctx, x - 1, g - h, w + 2, 2, LIME[4]);
  rect(ctx, x, g - h + 2, w, h - 2, LIME[2]);
  rect(ctx, x, g - h + 2, w, 1, LIME[1]);
  rect(ctx, x, g - h + 3, 1, h - 3, LIME[3]);
  rect(ctx, x + w - 3, g - h + 2, 3, h - 2, LIME[1]);
}

export function bull(ctx: Ctx, cx: number, g: number) {
  plinth(ctx, cx - 17, g, 34, 11);
  statue(ctx, cx - 18, g - 11, BULL);
}

export function bear(ctx: Ctx, cx: number, g: number) {
  plinth(ctx, cx - 11, g, 23, 8);
  statue(ctx, cx - 10, g - 8, BEAR);
}

export function column(ctx: Ctx, x: number, top: number, bottom: number) {
  const w = 8;
  rect(ctx, x, top, w, bottom - top, LIME[2]);
  rect(ctx, x, top, 1, bottom - top, LIME[3]);
  rect(ctx, x + 1, top, 2, bottom - top, LIME[4]);
  for (const flute of [3, 5]) rect(ctx, x + flute, top, 1, bottom - top, LIME[1]);
  rect(ctx, x + 7, top, 1, bottom - top, LIME[0]);
  for (const [y, h] of [[top, 5], [bottom - 5, 5]]) {
    rect(ctx, x - 1, y, w + 2, h, LIME[3]);
    rect(ctx, x - 1, y, w + 2, 1, LIME[4]);
    rect(ctx, x - 1, y + h - 1, w + 2, 1, LIME[1]);
    rect(ctx, x + w - 1, y + 1, 2, h - 1, LIME[1]);
  }
}

/** Low gable with a coin and rising bars carved into it. */
export function pediment(ctx: Ctx, cx: number, base: number, half: number, h: number) {
  for (let row = 0; row < h; row++) {
    const s = Math.round(((row + 1) / h) * half);
    rect(ctx, cx - s, base - h + row, s * 2, 1, LIME[1]);
    const inner = s - Math.round(half / h) - 3;
    if (inner > 0) rect(ctx, cx - inner, base - h + row, inner * 2, 1, LIME[0]);
    const slab = Math.min(s, Math.round(half / h) + 1);
    rect(ctx, cx - s, base - h + row, slab, 1, LIME[4]);
    rect(ctx, cx + s - slab, base - h + row, slab, 1, LIME[2]);
  }
  for (let i = 0; i < 6; i++) {
    const tall = 2 + i;
    rect(ctx, cx - 47 + i * 6, base - tall - 1, 4, tall, LIME[2]);
    rect(ctx, cx - 47 + i * 6, base - tall - 1, 1, tall, LIME[4]);
    rect(ctx, cx + 43 - i * 6, base - tall - 1, 4, tall, LIME[2]);
    rect(ctx, cx + 43 - i * 6, base - tall - 1, 1, tall, LIME[4]);
  }
  for (let row = -5; row <= 5; row++) {
    const s = Math.round(Math.sqrt(30 - row * row));
    rect(ctx, cx - s, base - 7 + row, s * 2, 1, BRONZE[1]);
    if (s > 2) rect(ctx, cx - s + 1, base - 7 + row, s * 2 - 2, 1, row < 0 ? BRONZE[3] : BRONZE[2]);
  }
  rect(ctx, cx - 1, base - 10, 2, 7, BRONZE[0]);
  rect(ctx, cx - 3, base - 10, 1, 3, BRONZE[4]);
}

/** Coins piled up like a rising bar chart. */
export function coinStack(ctx: Ctx, x: number, g: number, count: number) {
  for (let i = 0; i < count; i++) {
    const y = g - 3 - i * 3;
    const shift = Math.round((hash(x, i, 61) - 0.5) * 2);
    rect(ctx, x + shift, y, 9, 3, BRONZE[1]);
    rect(ctx, x + shift, y, 9, 1, BRONZE[3]);
    rect(ctx, x + shift, y, 3, 1, BRONZE[4]);
    rect(ctx, x + shift + 7, y + 1, 2, 2, BRONZE[0]);
  }
}

const SPIN = [5, 3, 1, 3];
/** One turning coin, 5 pixels tall. */
export function coin(ctx: Ctx, x: number, y: number, turn: number) {
  const w = SPIN[((Math.floor(turn) % 4) + 4) % 4];
  const left = x - (w >> 1);
  rect(ctx, left, y - 1, w, 3, BRONZE[2]);
  rect(ctx, w > 3 ? left + 1 : left, y - 2, w > 3 ? 3 : w, 5, w > 1 ? BRONZE[3] : BRONZE[2]);
  if (w > 1) rect(ctx, left, y - 1, 1, 2, BRONZE[4]);
  if (w > 3) rect(ctx, x + 1, y - 1, 1, 3, BRONZE[1]);
}

/** A four-pointed glint that opens and closes; t runs 0 to 1. */
export function glint(ctx: Ctx, x: number, y: number, t: number) {
  if (t <= 0 || t >= 1) return;
  const r = Math.round(Math.sin(t * Math.PI) * 2);
  rect(ctx, x - r, y, r * 2 + 1, 1, '#fff6cf');
  rect(ctx, x, y - r, 1, r * 2 + 1, '#fff6cf');
}
