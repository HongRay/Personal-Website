import { orchardTree, shrub } from './grove';
import { bayer, createSurface, Ctx, hash, hexToRgb, Ramp, rect } from './draw';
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

const PEAKS: Ramp = ['#475693', '#5676bc', '#70a0cd', '#9acde6', '#cbe6ef', '#fffbdc'];
const HILLS: Ramp = ['#184573', '#27868a', '#57b686', '#87da89'];
const PINE: Ramp = ['#10253c', '#143d46', '#195553', '#287562', '#58a566', '#b1cd68'];
const BARK: Ramp = ['#24150f', '#3d2517', '#5c3a22'];

const tri = (x: number) => Math.abs(((x % 1) + 1) % 1 - 0.5) * 2;

/** Trace the ridgeline down the rock at an angle, so each peak has
 * continuous planes of sun and shadow. Only dither between close tones.
 */
function ridge(ctx: Ctx, w: number, h: number, top: (x: number) => number, ramp: Ramp, snow: number) {
  const image = ctx.createImageData(w, h);
  const colors = ramp.map(hexToRgb);
  const slope = Array.from({ length: w }, (_, x) => (top(x + 4) - top(x - 4)) / 8);
  for (let x = 0; x < w; x++) {
    const t = Math.round(top(x));
    for (let y = Math.max(0, t); y < h; y++) {
      const depth = y - t;
      const facet = Math.min(w - 1, x + Math.floor(depth * 0.36 + tri(y / 19) * 2));
      const sun = slope[facet] * 0.32 + slope[x] * 0.09;
      const seam = tri((x + y * 0.42) / 21) * 0.16;
      let light = 0.39 + sun + seam - depth / 200;
      if (y < snow + tri(x / 17) * 9 + tri(x / 6) * 3) light += 0.46;
      const step = Math.round(light * (colors.length - 1) + (bayer(x, y) - 0.5) * 0.38);
      const c = colors[Math.max(0, Math.min(colors.length - 1, step))];
      const i = (y * w + x) * 4;
      image.data[i] = c[0]; image.data[i + 1] = c[1]; image.data[i + 2] = c[2]; image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function pine(ctx: Ctx, x: number, ground: number, h: number, seed: number) {
  rect(ctx, x - 1, ground - 9, 3, 9, BARK[1]);
  rect(ctx, x + 1, ground - 9, 1, 9, BARK[2]);
  const tiers = Math.max(3, Math.round(h / 11));
  const gap = (h - 4) / (tiers + 0.45);
  for (let i = 0; i < tiers; i++) {
    const y = ground - h + Math.round(i * gap);
    const height = Math.round(gap * 1.45);
    const reach = Math.round(2 + ((i + 1) / tiers) * h * 0.23);
    for (let row = 0; row < height; row++) {
      const t = (row + 1) / height;
      const half = Math.floor(t ** 1.35 * reach);
      const tip = Math.floor(hash(row >> 1, i, seed) * half * 0.35);
      const edge = x + half + tip;
      const l = x - half;
      rect(ctx, l, y + row, edge - l + 1, 1, PINE[t > 0.83 ? 0 : 1]);
      const split = x - Math.floor(half * 0.25) + tip;
      rect(ctx, split, y + row, edge - split + 1, 1, PINE[t > 0.8 ? 2 : 3]);
      if (t < 0.8) rect(ctx, edge - Math.floor(half / 3), y + row, Math.floor(half / 3) + 1, 1, PINE[i === 0 ? 5 : 4]);
      if (half > 4) rect(ctx, l + 1, y + row, 2 + tip, 1, PINE[2]);
    }
    // Drooping tips break up the lower edge of each bough.
    for (let dx = -reach; dx < reach; dx += 4) {
      const drop = Math.floor(hash(dx, i, seed) * gap * 0.35);
      if (drop) rect(ctx, x + dx, y + height, 3, drop, PINE[dx > 0 ? 2 : 0]);
    }
  }
}

export function autumnTree(ctx: Ctx, x: number, ground: number, h: number, seed: number) {
  orchardTree(ctx, x, ground, h, seed, 'autumn');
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
    make(0.12, { night: 0.69, day: 0.22 }, (ctx, w, at) => {
      // A granite dome watches over the wilds: a nod to Yosemite's Half Dome.
      const dome = Math.round(at(zoneX('wilds'))) - 40;
      ridge(ctx, w, height, (x) => {
        const range = ground - 46 - tri(x / 174 + 0.2) * 62 - tri(x / 71) * 22 - tri(x / 23) * 6;
        const d = x - dome;
        const rock = d > -14 && d < 74 ? ground - 134 + (d < 0 ? -d * 3 : (d / 74) ** 2 * 74) : ground;
        return Math.min(range, rock);
      }, PEAKS, ground - 100);
      // Pool mist in the valley, leaving the summits clear.
      const fog = ctx.createLinearGradient(0, ground - 102, 0, ground - 26);
      fog.addColorStop(0, '#b4cfff00');
      fog.addColorStop(1, '#e3eaffed');
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, w, height);
      ctx.globalCompositeOperation = 'source-over';
    }),
    make(0.3, { night: 0.53, day: 0.25 }, (ctx, w) => {
      const top = (x: number) => ground - 30 - Math.sin(x / 61) * 12 - Math.sin(x / 23 + 2) * 5;
      ridge(ctx, w, height, top, HILLS, -999);
      for (let x = 4; x < w; x += 7 + Math.floor(hash(x, 0, 5) * 14))
        pine(ctx, x, Math.round(top(x)) + 4, 14 + Math.floor(hash(x, 1, 5) * 14), x);
    }),
    make(NEAR_PARALLAX, { night: 0.5, day: 0.2 }, (ctx, w, at) => {
      const built = SCENES.filter((scene) => scene.paintBackdrop).map((scene) => ({ scene, cx: Math.round(at(zoneX(scene.zone))) }));
      for (let x = 0; x < w; x += 41 + Math.floor(hash(x, 0, 7) * 32)) {
        if (built.some(({ cx }) => Math.abs(x - cx) < BACKDROP_REACH)) continue;
        const h = 53 + Math.floor(hash(x, 1, 7) * 35);
        const kind = hash(x, 2, 7);
        if (kind < 0.23) pine(ctx, x, ground + 3, h, x);
        else orchardTree(ctx, x, ground + 3, h, x, kind < 0.92 ? 'summer' : 'spring');
      }
      for (let x = 4; x < w; x += 10 + Math.floor(hash(x, 6) * 10)) {
        if (!built.some(({ cx }) => Math.abs(x - cx) < BACKDROP_REACH))
          shrub(ctx, x, ground, 7 + Math.floor(hash(x, 8) * 6));
      }
      for (const { scene, cx } of built) scene.paintBackdrop!(ctx, cx, ground);
    }),
  ];
}
