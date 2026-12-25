import { rasterText, textWidth } from '@/lib/pixelfx/core/font.js';
import { createSurface, Ctx, rect } from '../draw';

export type Colors = Record<string, string>;

/** Paints a picture written as rows of letters, one letter per pixel. */
export function sprite(rows: readonly string[], colors: Colors): HTMLCanvasElement {
  const [canvas, ctx] = createSurface(Math.max(...rows.map((row) => row.length)), rows.length);
  rows.forEach((row, y) => [...row].forEach((key, x) => colors[key] && rect(ctx, x, y, 1, 1, colors[key])));
  return canvas;
}

const kept = new Map<string, HTMLCanvasElement>();

/** Makes a picture the first time it is asked for, then keeps it. */
export function keep(key: string, make: () => HTMLCanvasElement) {
  let canvas = kept.get(key);
  if (!canvas) kept.set(key, (canvas = make()));
  return canvas;
}

export function write(ctx: Ctx, text: string, font: 'mini' | 'big', x: number, y: number, color: string) {
  ctx.fillStyle = color;
  rasterText(text, font, (px: number, py: number) => ctx.fillRect(x + px, y + py, 1, 1));
}

export const wordWidth = (text: string, font: 'mini' | 'big'): number => textWidth(text, font);

/** A one pixel line. */
export function line(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, color: string) {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= steps; i++) rect(ctx, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, 1, 1, color);
}

/** 0 before from, 1 after to, eased in between. */
export function ease(value: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** How far the class has jumped up: quick to rise after a poke, gone again before the energy runs out. */
export const cheer = (energy: number) => (energy > 0 ? ease(1 - energy, 0, 0.1) * ease(energy, 0.04, 0.24) : 0);
