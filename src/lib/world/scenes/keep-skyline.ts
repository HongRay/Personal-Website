import { bayer, createSurface, Ctx, hash, Ramp, rect } from '../draw';
import { drawLedChart } from './keep-ticker';
import type { SceneFrame } from './scene';

const FAR: Ramp = ['#41618a', '#54789e', '#6c93b3', '#8db3c8'];
const NEAR: Ramp = ['#1d2c55', '#2b4070', '#3b578a', '#5f83b3'];
const GLASS: Ramp = ['#17405c', '#215a74', '#2f7a8e', '#58adb4'];

type Crown = 'flat' | 'steps' | 'spire' | 'slant';
interface Tower { dx: number; w: number; h: number; ramp: Ramp; crown: Crown; windows: 'grid' | 'bands' | 'strips' }

/** Offsets are from the zone centre. The right side stays low, under the sun and moon. */
const TOWERS: readonly Tower[] = [
  { dx: -126, w: 26, h: 142, ramp: FAR, crown: 'steps', windows: 'grid' },
  { dx: -92, w: 24, h: 178, ramp: FAR, crown: 'spire', windows: 'strips' },
  { dx: -60, w: 30, h: 164, ramp: FAR, crown: 'flat', windows: 'bands' },
  { dx: -4, w: 24, h: 186, ramp: FAR, crown: 'steps', windows: 'grid' },
  { dx: 34, w: 26, h: 154, ramp: FAR, crown: 'slant', windows: 'strips' },
  { dx: 72, w: 24, h: 132, ramp: FAR, crown: 'steps', windows: 'grid' },
  { dx: 108, w: 22, h: 140, ramp: FAR, crown: 'spire', windows: 'strips' },
  { dx: -132, w: 28, h: 104, ramp: GLASS, crown: 'slant', windows: 'bands' },
  { dx: -106, w: 24, h: 156, ramp: NEAR, crown: 'steps', windows: 'grid' },
  { dx: -78, w: 26, h: 126, ramp: NEAR, crown: 'flat', windows: 'strips' },
  { dx: -36, w: 38, h: 200, ramp: NEAR, crown: 'spire', windows: 'grid' },
  { dx: 6, w: 28, h: 168, ramp: GLASS, crown: 'slant', windows: 'bands' },
  { dx: 40, w: 24, h: 122, ramp: NEAR, crown: 'steps', windows: 'grid' },
  { dx: 62, w: 26, h: 96, ramp: GLASS, crown: 'flat', windows: 'bands' },
  { dx: 86, w: 32, h: 126, ramp: NEAR, crown: 'flat', windows: 'grid' },
  { dx: 116, w: 16, h: 84, ramp: GLASS, crown: 'slant', windows: 'strips' },
];

const REACH = 132;
const TOP = 224;
const LIT = ['#ffd98a', '#ffe9b8', '#8fe8dc'];
/** LED walls hung on two of the towers: offset, height of the top edge, size. */
const LEDS = [{ dx: -32, top: 190, w: 30, h: 24 }, { dx: 89, top: 118, w: 26, h: 22 }];

function windowsOf({ dx, w, h, windows }: Tower, each: (x: number, y: number, w: number, h: number) => void) {
  const [stepX, stepY, ww, wh] = { grid: [4, 5, 2, 3], bands: [w - 4, 4, w - 4, 2], strips: [4, 7, 2, 6] }[windows];
  for (let y = 8; y < h - 4; y += stepY)
    for (let x = 2; x + ww <= w - 1; x += stepX) each(dx + x, h - y, ww, wh);
}

function crownOf(ctx: Ctx, cx: number, g: number, { dx, w, h, ramp, crown }: Tower) {
  const x = cx + dx;
  const mid = x + (w >> 1);
  if (crown === 'steps' || crown === 'spire') {
    for (let i = 1; i <= 2; i++) {
      const inset = i * 4;
      rect(ctx, x + inset, g - h - i * 5, w - inset * 2, 5, ramp[1]);
      rect(ctx, x + inset, g - h - i * 5, w - inset * 2, 1, ramp[3]);
      rect(ctx, x + inset, g - h - i * 5, 2, 5, ramp[2]);
    }
    if (crown === 'spire') rect(ctx, mid, g - h - 23, 1, 14, ramp[2]);
  } else if (crown === 'slant') {
    for (let i = 0; i < w; i++) {
      const rise = Math.round((i / w) * 10);
      rect(ctx, x + i, g - h - rise, 1, rise, ramp[1]);
      rect(ctx, x + i, g - h - rise, 1, 1, ramp[3]);
    }
  } else {
    rect(ctx, x + 4, g - h - 4, 7, 4, ramp[0]);
    rect(ctx, x + w - 8, g - h - 7, 1, 7, ramp[1]);
  }
}

export function paintSkyline(ctx: Ctx, cx: number, g: number) {
  for (const tower of TOWERS) {
    const { dx, w, h, ramp } = tower;
    const x = cx + dx;
    crownOf(ctx, cx, g, tower);
    rect(ctx, x, g - h, w, h + 3, ramp[1]);
    // Right side falls into shade; the foot fades into street haze.
    for (let sy = 0; sy < h; sy++)
      for (let sx = w >> 1; sx < w; sx++)
        if (bayer(sx, sy) < (sx - w / 2) / (w * 0.6)) rect(ctx, x + sx, g - h + sy, 1, 1, ramp[0]);
    windowsOf(tower, (wx, up, ww, wh) => {
      rect(ctx, cx + wx, g - up, ww, wh, wx - dx < w * 0.45 ? ramp[2] : ramp[0]);
      if (hash(wx, up, 63) > 0.88) rect(ctx, cx + wx, g - up, Math.min(ww, 5), 1, ramp[3]);
    });
    rect(ctx, x, g - h, 1, h, ramp[3]);
    rect(ctx, x, g - h, w, 1, ramp[3]);
  }
  for (const led of LEDS) rect(ctx, cx + led.dx - 1, g - led.top - 1, led.w + 2, led.h + 2, '#10162f');
}

let lights: HTMLCanvasElement | undefined;

/** Which windows are lit, painted once in tower order so nearer walls hide the rooms behind them. */
function buildLights() {
  const [canvas, ctx] = createSurface(REACH * 2, TOP);
  for (const tower of TOWERS) {
    ctx.clearRect(REACH + tower.dx, TOP - tower.h - 10, tower.w, tower.h + 10);
    const far = tower.ramp === FAR;
    windowsOf(tower, (wx, up, ww, wh) => {
      if (ww > 6) {
        for (let i = 0; i + 4 <= ww; i += 4)
          if (hash(wx + (i >> 3), up, 64) > 0.55) rect(ctx, REACH + wx + i, TOP - up, 4, wh, hash(wx, up, 65) > 0.5 ? '#a8f0e4' : '#6fcfd0');
      } else if (hash(wx, up, 64) > (far ? 0.7 : 0.5))
        rect(ctx, REACH + wx, TOP - up, ww, wh, far ? '#c9b98a' : LIT[Math.floor(hash(wx, up, 65) * 3)]);
    });
  }
  return canvas;
}

export function drawSkyline({ ctx, backdropX: cx, g, time, night, swing, reducedMotion, glow }: SceneFrame) {
  if (night > 0.02) {
    lights ??= buildLights();
    ctx.globalAlpha = night * 0.85;
    ctx.drawImage(lights, cx - REACH, g - TOP);
    ctx.globalAlpha = 1;
  }
  const surge = swing.candles;
  LEDS.forEach(({ dx, top, w, h }, i) => {
    drawLedChart(ctx, cx + dx, g - top, w, h, i + 1, time, surge, hash);
    if (night > 0.3) glow(cx + dx + w / 2, g - top + h / 2, 22, '#2fbfa0', (0.12 + surge * 0.12) * night);
  });
  // Aircraft warning lights on the spires.
  for (const { dx, w, h, crown } of TOWERS)
    if (crown === 'spire' && (reducedMotion || Math.sin(time * 1.8 + dx) > -0.2)) {
      const x = cx + dx + (w >> 1);
      rect(ctx, x, g - h - 24, 1, 2, '#ff5a5a');
      if (night > 0.3) glow(x, g - h - 23, 6, '#ff5a5a', 0.3 * night);
    }
}
