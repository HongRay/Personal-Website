import { ball, bayer, createSurface, Ctx, hash, hexToRgb, Ramp, rect } from './draw';
import { SCENES } from './scenes';
import { BACKDROP_REACH } from './scenes/scene';
import { zoneX } from './zones';

/** How fast the layer the zone scenes paint their backdrops on moves. */
export const NEAR_PARALLAX = 0.58;

/** Parallax layers from far to near. Painted once, then only scrolled. */
export interface Layer {
  canvas: HTMLCanvasElement;
  parallax: number;
  /** How strongly the air tints the layer at night and by day. */
  haze: { night: number; day: number };
}

const PEAKS: Ramp = ['#2f3d63', '#44557f', '#61749c', '#8798ba', '#b9c5da', '#eef3fa'];
const HILLS: Ramp = ['#173a34', '#215043', '#2f6a4d', '#458657'];
const PINE: Ramp = ['#0d2624', '#143a30', '#1d5139', '#2f6d43', '#4f8d4d'];
const AUTUMN: Ramp = ['#5b2a16', '#8f431b', '#c56d20', '#e89c2f', '#f8cc5c'];
const BARK: Ramp = ['#24150f', '#3d2517', '#5c3a22'];

const tri = (x: number) => Math.abs(((x % 1) + 1) % 1 - 0.5) * 2;

/** Fills everything under a ridge line, shaded by slope with ordered dithering. */
function ridge(ctx: Ctx, w: number, h: number, top: (x: number) => number, ramp: Ramp, snow: number) {
  const image = ctx.createImageData(w, h);
  const colors = ramp.map(hexToRgb);
  for (let x = 0; x < w; x++) {
    const t = Math.round(top(x));
    const slope = (top(x + 3) - top(x - 3)) / 6;
    for (let y = Math.max(0, t); y < h; y++) {
      const depth = y - t;
      const crag = hash(x >> 2, (y + x) >> 3, 9) * 0.3;
      let light = 0.5 - slope * 0.45 - (depth / h) * 0.35 + crag - 0.1;
      if (t < snow && depth < (snow - t) * 0.5 + tri(x / 9) * 7) light += 0.65;
      const step = Math.floor(light * (colors.length - 1) + bayer(x, y));
      const c = colors[Math.max(0, Math.min(colors.length - 1, step))];
      const i = (y * w + x) * 4;
      image.data[i] = c[0]; image.data[i + 1] = c[1]; image.data[i + 2] = c[2]; image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function pine(ctx: Ctx, x: number, ground: number, h: number, seed: number) {
  rect(ctx, x - 1, ground - 6, 3, 6, BARK[1]);
  rect(ctx, x - 1, ground - 6, 1, 6, BARK[2]);
  const tiers = Math.max(3, Math.round(h / 10));
  for (let i = 0; i < tiers; i++) {
    const y0 = ground - 5 - ((tiers - i) * (h - 6)) / tiers;
    const tierHeight = (h / tiers) * 1.45;
    const reach = 3 + ((i + 1) / tiers) * h * 0.24;
    for (let row = 0; row < tierHeight; row++) {
      const s = Math.round((row / tierHeight) * reach + hash(row, i, seed));
      rect(ctx, x - s, y0 + row, s * 2 + 1, 1, PINE[2]);
      rect(ctx, x + Math.round(s * 0.2), y0 + row, Math.round(s * 0.8) + 1, 1, PINE[1]);
      rect(ctx, x - s, y0 + row, Math.max(1, Math.round(s * 0.35)), 1, PINE[3]);
      if (hash(row, i, seed + 4) > 0.6) rect(ctx, x - s, y0 + row, 2, 1, PINE[4]);
    }
    rect(ctx, x - reach + 1, y0 + tierHeight, reach * 2, 1, PINE[0]);
  }
}

export function autumnTree(ctx: Ctx, x: number, ground: number, h: number, seed: number) {
  rect(ctx, x - 2, ground - h * 0.5, 4, h * 0.5, BARK[1]);
  rect(ctx, x - 2, ground - h * 0.5, 1, h * 0.5, BARK[2]);
  const r = Math.round(h * 0.24);
  ball(ctx, x + r - 2, Math.round(ground - h * 0.55), r, AUTUMN, seed);
  ball(ctx, x - r + 1, Math.round(ground - h * 0.6), r, AUTUMN, seed + 1);
  ball(ctx, x, Math.round(ground - h * 0.78), Math.round(r * 1.1), AUTUMN, seed + 2);
}

export function buildBackdrop(viewWidth: number, height: number, ground: number, maxCamera: number): Layer[] {
  const make = (
    parallax: number, haze: Layer['haze'], paint: (ctx: Ctx, w: number, at: (worldX: number) => number) => void,
  ): Layer => {
    const w = Math.ceil(viewWidth + maxCamera * parallax) + 2;
    const [canvas, ctx] = createSurface(w, height);
    // Where a world position lines up on this layer when the camera is centred on it.
    paint(ctx, w, (worldX) => (worldX - viewWidth / 2) * parallax + viewWidth / 2);
    return { canvas, parallax, haze };
  };

  return [
    make(0.12, { night: 0.56, day: 0.5 }, (ctx, w, at) => {
      // A granite dome watches over the wilds: a nod to Yosemite's Half Dome.
      const dome = Math.round(at(zoneX('wilds'))) - 40;
      ridge(ctx, w, height, (x) => {
        const range = ground - 46 - tri(x / 174 + 0.2) * 62 - tri(x / 71) * 22 - tri(x / 23) * 6;
        const d = x - dome;
        const rock = d > -14 && d < 74 ? ground - 134 + (d < 0 ? -d * 3 : (d / 74) ** 2 * 74) : ground;
        return Math.min(range, rock);
      }, PEAKS, ground - 92);
    }),
    make(0.3, { night: 0.42, day: 0.34 }, (ctx, w) => {
      const top = (x: number) => ground - 30 - Math.sin(x / 61) * 12 - Math.sin(x / 23 + 2) * 5;
      ridge(ctx, w, height, top, HILLS, -999);
      for (let x = 4; x < w; x += 7 + Math.floor(hash(x, 0, 5) * 14))
        pine(ctx, x, Math.round(top(x)) + 4, 14 + Math.floor(hash(x, 1, 5) * 14), x);
    }),
    make(NEAR_PARALLAX, { night: 0.28, day: 0.12 }, (ctx, w, at) => {
      const built = SCENES.filter((scene) => scene.paintBackdrop).map((scene) => ({ scene, cx: Math.round(at(zoneX(scene.zone))) }));
      for (let x = 0; x < w; x += 15 + Math.floor(hash(x, 0, 7) * 34)) {
        if (built.some(({ cx }) => Math.abs(x - cx) < BACKDROP_REACH)) continue;
        const h = 36 + Math.floor(hash(x, 1, 7) * 34);
        if (hash(x, 2, 7) > 0.72) autumnTree(ctx, x, ground + 3, h, x);
        else pine(ctx, x, ground + 3, h, x);
      }
      for (const { scene, cx } of built) scene.paintBackdrop!(ctx, cx, ground);
    }),
  ];
}
