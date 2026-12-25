import { rasterText, textWidth } from '@/lib/pixelfx/core/font.js';
import { createSurface, Ctx, hash, rect } from '../draw';
import type { SceneFrame } from './scene';

/** Quadcopters: painted once per tilt, then flown along looping paths. */
type Size = 'big' | 'mid' | 'far';

interface Model { art: string[]; /** Rotor hubs, from the sprite's top left. */ hubs: [number, number][]; blade: number; lights: [number, number][] }

const MODELS: Record<Size, Model> = {
  big: {
    art: [
      '..kk.....................kk..',
      '..kk....k....kkk....k....kk..',
      '..dd....k..kkWLLkk..k....dd..',
      '.kLBkkk.d.kWWLLBBBk.d.kkkBBk.',
      '.kLBBBBkkkLLLLBBBBDkkkBBDDDk.',
      '..kkkLLBBBBLBBBBBDDBBBBDkkk..',
      '.....kkkkkkBBBBBDDkkkkkk.....',
      '.........kkkCCCCkkk..........',
      '.........k.kkGGk..k..........',
      '........k..kGWGk...k.........',
      '.......kk...kkk....kk........',
      '......kkkk........kkkk.......',
    ],
    hubs: [[2.5, 0], [8, 1], [20, 1], [25.5, 0]], blade: 6, lights: [[2, 5], [26, 5]],
  },
  mid: {
    art: [
      '.k...............k.',
      '.d...k..kkk..k...d.',
      'kLBk.d.kWLBk.d.kBDk',
      '.kLBBBBLLBBBBBBDDk.',
      '..kkkkkBBBBDkkkkk..',
      '......kkCCCkk......',
      '.....k..kGk..k.....',
      '....kk...k...kk....',
    ],
    hubs: [[1, 0], [5, 1], [13, 1], [17, 0]], blade: 4, lights: [[1, 4], [17, 4]],
  },
  far: {
    art: [
      'b....b....b',
      'bb.bBBBb.bb',
      '.bBBBBbBBb.',
      '...bbCbb...',
      '...b...b...',
    ],
    hubs: [[0, 0], [10, 0]], blade: 2, lights: [[1, 3]],
  },
};

const INK: Record<string, string> = {
  k: '#10172a', d: '#2d3a54', D: '#3b4a68', B: '#66799b', L: '#a9bcd6', W: '#f4f9ff', G: '#1a3d5a', C: '#6fe6ff', b: '#2a3a5a',
};
const JAMMED: Record<string, string> = { ...INK, C: '#ff5a4a' };

const cache = new Map<string, HTMLCanvasElement>();

/** Leaning shears the sprite in whole pixels, so the edges stay crisp. */
function sprite(size: Size, tilt: number, jammed: boolean) {
  const key = `${size}${tilt}${jammed}`;
  const made = cache.get(key);
  if (made) return made;
  const { art } = MODELS[size];
  const w = art[0].length;
  const [canvas, ctx] = createSurface(w, art.length + 8);
  art.forEach((line, y) => {
    for (let x = 0; x < w; x++) {
      const ink = (jammed ? JAMMED : INK)[line[x]];
      if (ink) rect(ctx, x, y + 4 + lean(x, w, tilt), 1, 1, ink);
    }
  });
  cache.set(key, canvas);
  return canvas;
}

const lean = (x: number, w: number, tilt: number) => Math.round(((x - (w - 1) / 2) / (w / 2)) * tilt);

export interface Drone {
  id: number;
  size: Size;
  /** Centre of the airframe on screen. */
  x: number;
  y: number;
  tilt: number;
  /** How badly the jammer has hold of it, 0 to 1. */
  jam: number;
}

const ease = (from: number, to: number, n: number) => {
  const t = Math.max(0, Math.min(1, (n - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * Turns the fading energy of the dish into a hit: nothing at the moment of the
 * poke, full a beat later when the wave arrives, and nothing again at the end.
 */
export function jamming(energy: number, delay: number) {
  if (energy <= 0) return 0;
  const since = 1 - energy;
  return ease(delay, delay + 0.2, since) * (1 - ease(0.52, 0.98, since));
}

/** Puts a drone on its smooth path and lets the jammer drag it off again. */
export function fly(frame: SceneFrame, id: number, size: Size, x: number, y: number, vx: number): Drone {
  const { time, swing, reducedMotion } = frame;
  const jam = jamming(swing.dish, 0.02 + hash(id, 1, 51) * 0.1);
  const reach = size === 'big' ? 1 : size === 'mid' ? 0.8 : 0.5;
  const shiver = reducedMotion ? 0 : jam * reach;
  const hover = Math.sin(time * 1.9 + id * 2.1) * 1.4;
  return {
    id, size, jam,
    x: Math.round(x + Math.sin(time * 13 + id) * 5 * shiver),
    y: Math.round(y + hover + jam * reach * (18 + hash(id, 2, 51) * 10) + Math.sin(time * 17 + id) * 2 * shiver),
    tilt: Math.round(Math.max(-2, Math.min(2, vx * 0.09)) + Math.sin(time * 11 + id * 3) * 3 * shiver),
  };
}

export function drawDrone(frame: SceneFrame, drone: Drone) {
  const { ctx, time, night, reducedMotion } = frame;
  const { id, size, x, y, jam } = drone;
  const { art, hubs, blade, lights } = MODELS[size];
  const tilt = size === 'far' ? Math.sign(drone.tilt) : drone.tilt;
  const w = art[0].length;
  const h = art.length;
  const left = x - (w >> 1);
  const top = y - (h >> 1);
  const shape = sprite(size, tilt, jam > 0.3);

  // Loss of control tears the picture into slipping bands.
  const tear = reducedMotion ? 0 : jam * (size === 'far' ? 1 : 3);
  if (tear > 0.6) {
    const beat = Math.floor(time * 12);
    for (let row = 0; row < h + 8; row += 3) {
      const slip = Math.round((hash(row, beat, id + 60) - 0.5) * 2 * tear);
      const band = Math.min(3, h + 8 - row);
      ctx.drawImage(shape, 0, row, w, band, left + slip, top - 4 + row, w, band);
    }
  } else ctx.drawImage(shape, left, top - 4);

  // Spinning blades: a soft disc with one bright streak running along it.
  hubs.forEach(([hx, hy], i) => {
    const near = size !== 'big' || i === 0 || i === hubs.length - 1;
    const reach = near ? blade : blade - 1;
    const cx = left + hx;
    const cy = top + hy - 1 + lean(hx, w, tilt);
    const spin = Math.floor(time * (jam > 0.3 ? 9 : 24)) + i;
    ctx.globalAlpha = 0.55;
    rect(ctx, cx - reach, cy, reach * 2 + 1, 1, night > 0.5 ? '#9fb6d6' : '#33415f');
    ctx.globalAlpha = 1;
    const side = spin % 2 ? 1 : -1;
    rect(ctx, side > 0 ? cx + 1 : cx - reach, cy, reach, 1, night > 0.5 ? '#e6f2ff' : '#5b6d8f');
    if (size === 'big' && near) rect(ctx, side > 0 ? cx - reach + 2 : cx + 2, cy - 1, reach - 2, 1, night > 0.5 ? '#6d84a8' : '#7f92b2');
  });

  // Navigation lights: green one side, red the other, blinking out of step.
  lights.forEach(([lx, ly], i) => {
    const on = reducedMotion || (time * 1.1 + id * 0.37 + i * 0.5) % 1 < 0.6;
    if (!on) return;
    const color = jam > 0.3 || i ? '#ff5a4a' : '#5dffa0';
    const px = left + lx;
    const py = top + ly + lean(lx, w, tilt);
    rect(ctx, px, py, size === 'big' ? 2 : 1, 1, color);
    if (night > 0.4 && size !== 'far') frame.glow(px + 1, py, size === 'big' ? 7 : 5, color, 0.4 * night);
  });

  if (jam > 0.15 && !reducedMotion) sparks(ctx, drone, time);
}

/** Sparks that drop from a jammed drone. */
function sparks(ctx: Ctx, { id, size, x, y, jam }: Drone, time: number) {
  const count = size === 'big' ? 9 : size === 'mid' ? 6 : 2;
  for (let i = 0; i < count; i++) {
    const clock = time * 2.2 + hash(i, id, 71);
    const age = clock % 1;
    const throwX = (hash(i, Math.floor(clock), 72 + id) - 0.5) * (size === 'big' ? 34 : 20);
    if (age > 0.25 + jam * 0.75) continue;
    const px = x + throwX * (0.3 + age);
    const py = y - 4 * Math.sin(age * 3) + age * age * 24;
    rect(ctx, px, py, 1, age < 0.4 && size !== 'far' ? 2 : 1, age < 0.25 ? '#ffffff' : age < 0.6 ? '#ffe07a' : '#ff8a3a');
  }
}

const LOCK_SECONDS = 6.5;

/** Brackets close in on one drone after another, hold, then let go. */
export function drawLock(frame: SceneFrame, drones: Drone[]) {
  const { ctx, time, width } = frame;
  const turn = Math.floor(time / LOCK_SECONDS);
  const t = (time % LOCK_SECONDS) / LOCK_SECONDS;
  if (t < 0.12 || t > 0.82) return;
  const seen = drones.filter((d) => d.size !== 'far' && d.x > 20 && d.x < width - 20);
  const drone = seen.find((d) => d.id === 1 + (turn % 3)) ?? seen[0];
  if (!drone) return;
  const { art } = MODELS[drone.size];
  const closing = 1 - ease(0.12, 0.26, t);
  const held = closing === 0;
  const color = held ? '#ff6a5a' : '#ffd84a';
  const hw = (art[0].length >> 1) + 5 + Math.round(closing * 14);
  const hh = (art.length >> 1) + 5 + Math.round(closing * 10);
  ctx.globalAlpha = Math.min(1, (t - 0.12) * 14, (0.82 - t) * 14);
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const cx = drone.x + sx * hw;
      const cy = drone.y + sy * hh;
      rect(ctx, sx < 0 ? cx : cx - 4, cy, 5, 1, color);
      rect(ctx, cx, sy < 0 ? cy : cy - 3, 1, 4, color);
    }
  if (held) {
    const text = drone.jam > 0.3 ? 'JAMMED' : `UAV 0${drone.id}`;
    const tx = drone.x - (textWidth(text, 'mini') >> 1);
    const ty = drone.y + hh + 3;
    rect(ctx, tx - 2, ty - 1, textWidth(text, 'mini') + 4, 7, '#10172a');
    ctx.fillStyle = color;
    rasterText(text, 'mini', (px: number, py: number) => ctx.fillRect(tx + px, ty + py, 1, 1));
  }
  ctx.globalAlpha = 1;
}
