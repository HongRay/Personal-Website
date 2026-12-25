import { rasterText, textWidth } from '@/lib/pixelfx/core/font.js';
import { createSurface, Ctx, rect } from '../draw';
import { DOWN, UP } from './keep-art';

export const TICKER_HEIGHT = 11;

/** Made-up figures, there for the look of it. */
const QUOTES: readonly [name: string, price: string, move: string, up: boolean][] = [
  ['BTC', '64,210', '1.8%', true],
  ['GOLD', '2,418.5', '0.6%', true],
  ['EUR/USD', '1.0842', '0.2%', false],
  ['SPX', '5,310', '0.9%', true],
  ['OIL', '78.40', '1.1%', false],
  ['ETH', '3,120', '2.4%', true],
  ['USD/JPY', '151.3', '0.3%', false],
];

export function write(ctx: Ctx, text: string, x: number, y: number, color: string, font: 'mini' | 'big' = 'mini') {
  ctx.fillStyle = color;
  rasterText(text, font, (px: number, py: number) => ctx.fillRect(Math.round(x) + px, Math.round(y) + py, 1, 1));
}

export function arrow(ctx: Ctx, x: number, y: number, up: boolean, color: string) {
  for (let i = 0; i < 4; i++) rect(ctx, x + 3 - i, up ? y + i : y + 3 - i, i * 2 + 1, 1, color);
}

let strips: { calm: HTMLCanvasElement; surge: HTMLCanvasElement } | undefined;

function buildStrip(rally: boolean) {
  const widths = QUOTES.map(([name, price, move]) =>
    textWidth(name, 'big') + textWidth(price, 'big') + textWidth(move, 'big') + 36);
  const [canvas, ctx] = createSurface(widths.reduce((a, b) => a + b, 0), TICKER_HEIGHT);
  rect(ctx, 0, 0, canvas.width, TICKER_HEIGHT, rally ? '#06352e' : '#0a0f26');
  let x = 6;
  QUOTES.forEach(([name, price, move, up], i) => {
    const color = rally ? UP[2] : up ? '#3be0a4' : '#ff6b7d';
    let at = x;
    write(ctx, name, at, 2, '#ffc845', 'big');
    at += textWidth(name, 'big') + 6;
    write(ctx, price, at, 2, rally ? '#ffffff' : '#e6ecff', 'big');
    at += textWidth(price, 'big') + 6;
    arrow(ctx, at, 3, rally || up, color);
    write(ctx, move, at + 9, 2, color, 'big');
    x += widths[i];
  });
  return canvas;
}

/** The scrolling band. A poke sends a green rally out from the middle, which closes again as it fades. */
export function drawTicker(ctx: Ctx, x: number, y: number, w: number, time: number, surge: number) {
  strips ??= { calm: buildStrip(false), surge: buildStrip(true) };
  const paint = (strip: HTMLCanvasElement, from: number, to: number) => {
    const offset = Math.floor(time * 16) % strip.width;
    for (let at = from; at < to;) {
      const sx = (offset + at) % strip.width;
      const run = Math.min(to - at, strip.width - sx);
      ctx.drawImage(strip, sx, 0, run, TICKER_HEIGHT, x + at, y, run, TICKER_HEIGHT);
      at += run;
    }
  };
  paint(strips.calm, 0, w);
  const reach = Math.round(Math.min(1, (1 - surge) * 5, surge * 4) * (w / 2));
  if (surge > 0 && reach > 0) {
    paint(strips.surge, w / 2 - reach, w / 2 + reach);
    if (reach < w / 2) for (const edge of [w / 2 - reach, w / 2 + reach - 1]) rect(ctx, x + edge, y, 1, TICKER_HEIGHT, UP[2]);
  }
}

/** A small LED wall with a live line chart. */
export function drawLedChart(
  ctx: Ctx, x: number, y: number, w: number, h: number, seed: number, time: number, surge: number,
  noise: (x: number, y: number, seed: number) => number,
) {
  rect(ctx, x, y, w, h, surge > 0.05 ? '#0c3b38' : '#0c1836');
  for (let row = 5; row < h - 1; row += 6) rect(ctx, x, y + row, w, 1, '#1d3a5c');
  const scroll = time * 3;
  const level = (px: number) => {
    const at = (px + Math.floor(scroll)) / 5;
    const i = Math.floor(at);
    const t = at - i;
    return noise(i, seed, 62) * (1 - t) + noise(i + 1, seed, 62) * t;
  };
  const rising = surge > 0.05 || level(w - 1) > level(0);
  const color = rising ? '#46e6ae' : '#ff7183';
  let last = -1;
  for (let px = 0; px < w; px++) {
    const lift = surge * (px / w) * 0.45;
    const py = Math.round((1 - Math.min(1, level(px) * 0.75 + 0.1 + lift)) * (h - 3)) + 1;
    const top = last < 0 ? py : Math.min(py, last);
    rect(ctx, x + px, y + py, 1, h - py, rising ? '#14564f' : '#4d2342');
    rect(ctx, x + px, y + top, 1, last < 0 ? 1 : Math.abs(py - last) + 1, color);
    last = py;
  }
}
