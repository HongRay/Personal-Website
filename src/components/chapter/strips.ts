import { rasterText, textWidth } from '@/lib/pixelfx/core/font.js';
import { bayer, Ctx, hash, rect } from '@/lib/world/draw';
import { ZoneId } from '@/lib/world/zones';

/** Strip height in art pixels. */
export const STRIP_HEIGHT = 11;

/** Paints one frame of a strip that is `w` pixels wide. `t` is in seconds. */
type StripPainter = (ctx: Ctx, w: number, t: number) => void;

const HOP_SECONDS = 1.4;

/** A live spectrum with two steady carriers and one signal that hops around, boxed once it is found. */
const spectrum: StripPainter = (ctx, w, t) => {
  const h = STRIP_HEIGHT;
  rect(ctx, 0, 0, w, h, '#071230');
  for (let x = 4; x < w; x += 12) for (let y = 1; y < h; y += 3) rect(ctx, x, y, 1, 1, '#17335f');

  const hop = Math.floor(t / HOP_SECONDS);
  const since = t - hop * HOP_SECONDS;
  const target = Math.round((0.3 + hash(hop, 7) * 0.62) * w);
  const frame = Math.floor(t * 8);
  const signals = [[w * 0.12, 6, 5], [w * 0.22, 4, 3], [target, Math.min(1, since * 5) * 8, 2.5]];
  for (let x = 0; x < w; x += 2) {
    let level = 1 + hash(x, frame, 5) * 2;
    for (const [at, height, spread] of signals) {
      level = Math.max(level, height * Math.exp(-(((x - at) / spread) ** 2)) + hash(x, frame, 9));
    }
    const bar = Math.min(h - 2, Math.round(level));
    rect(ctx, x, h - bar, 1, bar, bar > 3 ? '#35c3e8' : '#1f6794');
    if (bar > 3) rect(ctx, x, h - bar, 1, 1, '#d8fbff');
  }

  if (since < 0.35) return;
  const [left, right] = [target - 7, target + 6];
  for (const x of [left, right]) {
    rect(ctx, x, 1, 1, 3, '#ffcf4a');
    rect(ctx, x, h - 4, 1, 3, '#ffcf4a');
    const arm = x === left ? x : x - 2;
    rect(ctx, arm, 1, 3, 1, '#ffcf4a');
    rect(ctx, arm, h - 2, 3, 1, '#ffcf4a');
  }
};

const CANDLE_SECONDS = 2.4;
const CANDLE_PITCH = 5;
const price = (i: number) =>
  0.5 + Math.sin(i * 0.42) * 0.2 + Math.sin(i * 0.17 + 1) * 0.2 + (hash(i, 3) - 0.5) * 0.3;

/** A terminal title bar whose tape is a candle chart. The newest candle is still trading. */
const candles: StripPainter = (ctx, w, t) => {
  const h = STRIP_HEIGHT;
  rect(ctx, 0, 0, w, h, '#04161a');
  const now = Math.floor(t / CANDLE_SECONDS) + 40;
  const part = (t / CANDLE_SECONDS) % 1;
  const tick = Math.floor(t * 5);
  const live = price(now) + (price(now + 1) - price(now)) * part + (hash(tick, 11) - 0.5) * 0.18 * (1 - part);
  const lastX = w - 12;
  const count = Math.max(1, Math.ceil((lastX - 24) / CANDLE_PITCH));

  // The scale follows whatever is on screen, like a real chart.
  const seen = Array.from({ length: count + 1 }, (_, back) => price(now - back));
  const low = Math.min(live, ...seen);
  const high = Math.max(live, ...seen);
  const yOf = (value: number) => Math.round(1 + ((high - value) / (high - low)) * (h - 3));
  for (let x = 25; x < w - 1; x += 4) rect(ctx, x, yOf(live), 2, 1, '#1d5a57');

  for (let back = 0; back < count; back++) {
    const i = now - back;
    const open = price(i);
    const close = back ? price(i + 1) : live;
    const top = yOf(Math.max(open, close));
    const bottom = yOf(Math.min(open, close));
    const x = lastX - back * CANDLE_PITCH;
    const up = close >= open;
    const wickUp = back ? 1 + Math.round(hash(i, 21)) : 1;
    rect(ctx, x + 1, Math.max(0, top - wickUp), 1, Math.min(h, bottom + 2) - Math.max(0, top - wickUp), up ? '#1c8f72' : '#a83550');
    rect(ctx, x, top, 3, Math.max(1, bottom - top), up ? '#3ee6b0' : '#ff6b81');
  }
  rect(ctx, w - 5, yOf(live) - 1, 4, 3, '#3ee6b0');

  rect(ctx, 0, 0, 23, h, '#0d3338');
  ['#ff6b81', '#fabc2d', '#3ee6b0'].forEach((color, i) => rect(ctx, 4 + i * 6, 4, 3, 3, color));
};

const LESSONS = ['HELLO CLASS!', '7 x 8 = 56', 'A B C D E F G', '1/2 + 1/2 = 1'];
const LESSON_SECONDS = 11;
const CHALK = '#eef5e6';

/** A chalkboard that gets written on, read, then wiped for the next lesson. */
const chalkboard: StripPainter = (ctx, w, t) => {
  const h = STRIP_HEIGHT;
  rect(ctx, 0, 0, w, h, '#1f4d3e');
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (hash(x >> 3, y >> 1, 4) > 0.72 && bayer(x, y) < 0.3) rect(ctx, x, y, 1, 1, '#2b5f4d');

  // Open on a finished lesson rather than an empty board.
  const clock = t + 4;
  const at = clock % LESSON_SECONDS;
  const lesson = LESSONS[Math.floor(clock / LESSON_SECONDS) % LESSONS.length];
  const size = textWidth(lesson, 'big');
  const written = Math.min(1, at / 2.5) * (size + 1);
  const wiped = Math.max(0, (at - LESSON_SECONDS + 1.2) * (size + 12));
  ctx.fillStyle = CHALK;
  rasterText(lesson, 'big', (x: number, y: number) => {
    if (x < written && x >= wiped) ctx.fillRect(6 + x, 2 + y, 1, 1);
  });
  if (at < 2.5) rect(ctx, 6 + written, 4, 1, 3, '#ffffff');
  if (wiped > 0 && wiped < size + 8) {
    rect(ctx, 4 + wiped, 1, 7, 6, '#c98d56');
    rect(ctx, 4 + wiped, 7, 7, 3, '#e9dfcf');
  }

  // Chalk drawings that stay up: a triangle, a pie cut in quarters and a star.
  // Phones only have room for the star beside a lesson.
  const triangle = ['#.......', '##......', '#.#.....', '#..#....', '#...#...', '#....#..', '########'];
  const pie = ['..###..', '.#.#.#.', '#..#..#', '#######', '#..#..#', '.#.#.#.', '..###..'];
  const star = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'];
  const x = w - 45;
  const draw = (shape: string[], left: number, color: string) =>
    shape.forEach((row, y) => [...row].forEach((c, i) => c === '#' && rect(ctx, left + i, 2 + y, 1, 1, color)));
  if (w > 140) {
    draw(triangle, x, '#f7c9b0');
    draw(pie, x + 16, '#bfe3f2');
  }
  draw(star, x + 32, '#ffe07a');
};

export const STRIPS: Partial<Record<ZoneId, StripPainter>> = { tower: spectrum, keep: candles, academy: chalkboard };
