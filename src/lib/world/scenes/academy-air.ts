import { createSurface, Ctx, hash, rect } from '../draw';
import { ease, keep, sprite, wordWidth, write } from './academy-sprites';
import type { SceneFrame } from './scene';

const HEADINGS = 24;

type Point = [number, number];
function inside(p: Point, a: Point, b: Point, c: Point) {
  const side = (q: Point, r: Point) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  const [u, v, w] = [side(a, b), side(b, c), side(c, a)];
  return !((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0));
}

/** A folded paper plane, drawn once for each heading. */
function paperPlane(ctx: Ctx, x: number, y: number, angle: number, mirrored: boolean) {
  const heading = ((Math.round((angle / (Math.PI * 2)) * HEADINGS) % HEADINGS) + HEADINGS) % HEADINGS;
  const image = keep(`plane${heading}${mirrored}`, () => {
    const [canvas, c] = createSurface(19, 19);
    const turn = (heading / HEADINGS) * Math.PI * 2;
    for (let py = 0; py < 19; py++)
      for (let px = 0; px < 19; px++) {
        const dx = (mirrored ? 18 - px : px) - 9;
        const dy = py - 9;
        const p: Point = [dx * Math.cos(turn) + dy * Math.sin(turn), dy * Math.cos(turn) - dx * Math.sin(turn)];
        if (inside(p, [8, 0], [-7, -6], [-4, 0.6])) rect(c, px, py, 1, 1, '#ffffff');
        else if (inside(p, [8, 0], [-4, 0], [-5, 5])) rect(c, px, py, 1, 1, '#8ea2d8');
      }
    return canvas;
  });
  ctx.drawImage(image, Math.round(x) - 9, Math.round(y) - 9);
}

/** Glides across the view with one loop on the way. */
function glide(u: number, from: number, to: number, y: number, radius: number): Point {
  const turn = ease(u, 0.34, 0.66) * Math.PI * 2;
  return [
    from + (to - from) * u + Math.sin(turn) * radius,
    y + Math.sin(u * Math.PI * 4) * 7 - (1 - Math.cos(turn)) * radius,
  ];
}

const FLIGHTS = [
  { y: 128, period: 17, start: 0.52, radius: 15, back: false },
  { y: 172, period: 23, start: 0.1, radius: 20, back: true },
  { y: 238, period: 20, start: 0.4, radius: 17, back: false },
  { y: 292, period: 26, start: 0.6, radius: 20, back: true },
];

export function paperPlanes({ ctx, x, g, time, night }: SceneFrame) {
  for (const { y, period, start, radius, back } of FLIGHTS) {
    if (y > g) continue;
    const u = (time / period + start) % 1;
    const at = (when: number): Point => {
      const [px, py] = glide(when, -250, 230, g - y, radius);
      return [x + (back ? -px : px), py];
    };
    ctx.fillStyle = night > 0.5 ? '#aebcf0' : '#5f7cc4';
    for (let i = 3; i < 13; i++) {
      if (u - i * 0.007 < 0) break;
      const [tx, ty] = at(u - i * 0.007);
      ctx.globalAlpha = 0.7 - i * 0.045;
      if (i % 3) ctx.fillRect(Math.round(tx), Math.round(ty), 1, 1);
    }
    ctx.globalAlpha = 1;
    const [px, py] = at(u);
    const [nx, ny] = at(u + 0.004);
    paperPlane(ctx, px, py, Math.atan2(ny - py, back ? px - nx : nx - px), back);
  }
}

const SYMBOLS = ['A', '+', '7', 'pi', 'B', '=', '3', 'x', 'C', 'root', '5', '%', '?', '2'];
const DRAWN: Record<string, string[]> = {
  pi: ['.######', '#.#..#.', '..#..#.', '..#..#.', '..#..#.', '.#...##'],
  root: ['...#####', '...#....', '...#....', '#..#....', '.#.#....', '..#.....', '..#.....'],
};

const symbol = (name: string, color: string) =>
  keep(`symbol${name}${color}`, () => {
    if (DRAWN[name]) return sprite(DRAWN[name], { '#': color });
    const [canvas, ctx] = createSurface(wordWidth(name, 'big'), 7);
    write(ctx, name, 'big', 0, 0, color);
    return canvas;
  });

/** Letters and sums drift up like chalk dust: some from the open book, some from behind the roofs. */
export function chalkDust({ ctx, x, g, time, night }: SceneFrame, bookX: number, bookY: number) {
  const colors = night > 0.5 ? ['#fff3cf', '#9fe0ff', '#ffc0d0'] : ['#29408a', '#8a3a5c', '#1f6b58'];
  const reach = g > 300 ? 230 : 104;
  SYMBOLS.forEach((name, i) => {
    const fromBook = i % 2 === 0;
    const lane = i >> 1;
    const u = (time / ((g > 300 ? 24 : 14) + (fromBook ? 0 : 3)) + ((lane * 3) % 7) / 7) % 1;
    const spread = fromBook ? (((lane * 4) % 7) / 6 - 0.5) * 60 * u : (((lane * 5) % 7) / 6 - 0.5) * 210;
    const px = (fromBook ? x + bookX : x) + spread + Math.sin(time * 0.8 + i * 2) * 4;
    const py = (fromBook ? g + bookY : g - 76) - u * reach;
    ctx.globalAlpha = Math.ceil(Math.min(1, u * 7, (1 - u) * 2.6) * 5) / 6;
    const image = symbol(name, colors[i % 3]);
    ctx.drawImage(image, Math.round(px - image.width / 2), Math.round(py));
  });
  ctx.globalAlpha = 1;
}

const CAP = [
  '......yy.....', '...ttttttt...', '.tttttttttty.', 'ttttttttttnyn', '.nnttttttnny.', '...nnnnnnn.y.', '...bbbbbbb.y.', '....bbbbb....',
];

/** The bell: caps and planes fly up from behind the roofs and drop back out of sight. */
export function capToss({ ctx, x, g, swing, reducedMotion }: SceneFrame) {
  if (swing.bell <= 0 || reducedMotion) return;
  const t = 1 - swing.bell;
  const cap = keep('cap', () => sprite(CAP, { t: '#5a6cc0', n: '#8ea2ee', b: '#2a3472', y: '#ffd24a' }));
  for (let i = 0; i < 12; i++) {
    const wait = hash(i, 1, 93) * 0.2;
    const u = (t - wait) / (0.98 - wait);
    if (u <= 0 || u >= 1) continue;
    const side = i % 2 ? 1 : -1;
    const home = side * (30 + (i >> 1) * 9);
    const px = Math.round(x + home + (hash(i, 2, 93) - 0.4) * side * 30 * Math.sin(u * Math.PI));
    const py = Math.round(g - 58 - 4 * u * (1 - u) * (62 + hash(i, 3, 93) * 48));
    // Tumbling: the cap leans as its columns slide.
    const lean = Math.sin(u * 13 + i) * 0.55;
    for (let c = 0; c < 13; c += 2)
      ctx.drawImage(cap, c, 0, Math.min(2, 13 - c), 8, px - 6 + c, py + Math.round((c - 6) * lean), Math.min(2, 13 - c), 8);
  }
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const u = Math.min(1, Math.max(0, (t - i * 0.025) / (0.97 - i * 0.025)));
    if (u <= 0 || u >= 1) continue;
    const at = (when: number): Point => [
      // A wide boomerang: out over the yard, round the top and home again.
      side * (34 + (i >> 1) * 17 + Math.sin(when * Math.PI * 2) * (34 + (i >> 1) * 14)),
      -56 - (1 - Math.cos(when * Math.PI * 2)) * (34 + (i >> 1) * 15),
    ];
    const [px, py] = at(u);
    const [nx, ny] = at(Math.min(1, u + 0.01));
    const back = nx < px;
    paperPlane(ctx, x + px, g + py, Math.atan2(ny - py, Math.abs(nx - px)), back);
  }
}
