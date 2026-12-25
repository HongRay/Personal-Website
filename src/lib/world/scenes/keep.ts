import { hash, rect } from '../draw';
import { zoneX } from '../zones';
import { bear, bull, coin, coinStack, column, DOWN, glint, LIME, pediment, SCREEN, UP } from './keep-art';
import { drawSkyline, paintSkyline } from './keep-skyline';
import { arrow, drawTicker, TICKER_HEIGHT, write } from './keep-ticker';
import { paving, STONE, VOID, WINDOW } from './kit';
import type { SceneFrame, ZoneScene } from './scene';

/** The chart wall: half its width, and its top and bottom edges above the ground. */
const HALF = 83;
const TOP = 125;
const FOOT = 36;
const TICKER_TOP = TOP + 2 + TICKER_HEIGHT;
const WALL = 107;
const OFFICE = { left: -196, right: -112, h: 96 };
const GRID = '#1a2c55';
const STACKS = [2, 4, 7];

/** Office windows with a trader's monitor in each. */
const desks = Array.from({ length: 20 }, (_, i) => ({ dx: OFFICE.left + 7 + (i % 5) * 16, up: 82 - Math.floor(i / 5) * 18 }));

export const keep: ZoneScene = {
  zone: 'keep',

  paintBackdrop: paintSkyline,

  paintLandmark(ctx, g) {
    const x = zoneX('keep');
    paving(ctx, x + OFFICE.left - 6, x + WALL + 5, g, STONE);

    // Brokers' office next door.
    const ox = x + OFFICE.left;
    const ow = OFFICE.right - OFFICE.left;
    rect(ctx, ox, g - OFFICE.h, ow, OFFICE.h, '#33406b');
    rect(ctx, ox, g - OFFICE.h, 2, OFFICE.h, '#6c80b4');
    rect(ctx, ox + ow - 5, g - OFFICE.h, 5, OFFICE.h, '#232c50');
    rect(ctx, ox - 2, g - OFFICE.h - 3, ow + 4, 4, '#54669b');
    rect(ctx, ox - 2, g - OFFICE.h - 3, ow + 4, 1, '#9db0dc');
    for (const { dx, up } of desks) {
      rect(ctx, x + dx - 1, g - up - 1, 12, 13, '#54669b');
      rect(ctx, x + dx, g - up, 10, 11, '#141a38');
      rect(ctx, x + dx - 1, g - up + 12, 12, 1, '#8296c8');
    }

    // Street door under a striped awning.
    rect(ctx, ox + 24, g - 17, 30, 17, '#54669b');
    rect(ctx, ox + 26, g - 15, 26, 15, '#1b3a55');
    rect(ctx, ox + 38, g - 15, 2, 15, '#54669b');
    for (let i = 0; i < 9; i++) {
      rect(ctx, ox + 21 + i * 4, g - 21, 4, 5, i % 2 ? LIME[4] : '#1f8f74');
      rect(ctx, ox + 21 + i * 4, g - 16, 3, 1, i % 2 ? LIME[2] : '#125c4c');
    }

    // The exchange: podium, chart wall between columns, ticker frieze, gable.
    rect(ctx, x - WALL + 3, g - TOP, (WALL - 3) * 2, TOP, LIME[1]);
    rect(ctx, x - HALF - 2, g - TOP - 1, HALF * 2 + 4, TOP - FOOT + 3, '#2a2f4d');
    rect(ctx, x - HALF, g - TOP, HALF * 2, TOP - FOOT, SCREEN);
    for (let i = 0; i < 6; i++) rect(ctx, x - HALF, g - TOP + 12 + i * 14, HALF * 2, 1, GRID);
    for (let i = -5; i <= 5; i += 2) for (let y = 2; y < TOP - FOOT; y += 3) rect(ctx, x + i * 13, g - TOP + y, 1, 1, '#22386a');
    for (const dx of [-105, -94, 86, 97]) column(ctx, x + dx, g - TOP, g - FOOT);
    rect(ctx, x - WALL, g - TICKER_TOP - 2, WALL * 2, TICKER_HEIGHT + 4, LIME[2]);
    rect(ctx, x - WALL, g - TOP - 1, WALL * 2, 1, LIME[0]);
    rect(ctx, x - WALL - 3, g - TICKER_TOP - 4, WALL * 2 + 6, 3, LIME[3]);
    rect(ctx, x - WALL - 3, g - TICKER_TOP - 4, WALL * 2 + 6, 1, LIME[4]);
    rect(ctx, x - WALL - 3, g - TICKER_TOP - 2, WALL * 2 + 6, 1, LIME[0]);
    pediment(ctx, x, g - TICKER_TOP - 4, WALL + 2, 17);
    rect(ctx, x, g - TICKER_TOP - 36, 1, 16, '#c6ccd9');

    rect(ctx, x - WALL, g - FOOT, WALL * 2, FOOT, LIME[2]);
    rect(ctx, x - WALL, g - FOOT, WALL * 2, 2, LIME[4]);
    rect(ctx, x - WALL, g - FOOT + 2, WALL * 2, 1, LIME[1]);
    for (let y = 9; y < FOOT; y += 7) rect(ctx, x - WALL, g - FOOT + y, WALL * 2, 1, LIME[1]);
    rect(ctx, x + WALL - 3, g - FOOT + 2, 3, FOOT - 2, LIME[0]);
    rect(ctx, x - WALL, g - 3, WALL * 2, 3, LIME[3]);
    rect(ctx, x - WALL, g - 3, WALL * 2, 1, LIME[4]);
    // Dark bays set the statues off.
    for (const [from, w] of [[-62, 42], [22, 34]]) {
      rect(ctx, x + from - 1, g - FOOT + 4, w + 2, FOOT - 4, LIME[4]);
      rect(ctx, x + from, g - FOOT + 5, w, FOOT - 5, '#232a4c');
      rect(ctx, x + from, g - FOOT + 5, w, 2, VOID);
      for (let i = 7; i < w; i += 9) rect(ctx, x + from + i, g - FOOT + 7, 1, FOOT - 10, '#303a63');
    }
    for (const dx of [-97, -78, 70, 89]) {
      rect(ctx, x + dx - 1, g - 28, 10, 20, LIME[4]);
      rect(ctx, x + dx, g - 27, 8, 18, VOID);
    }
    // A glowing handset as the front door: the keep went mobile.
    rect(ctx, x - 13, g - FOOT, 26, FOOT, LIME[1]);
    rect(ctx, x - 13, g - FOOT, 1, FOOT, LIME[4]);
    rect(ctx, x - 9, g - 37, 18, 34, '#10142c');
    rect(ctx, x - 8, g - 38, 16, 36, '#10142c');
    rect(ctx, x - 2, g - 36, 4, 1, '#5c6484');

    bull(ctx, x - 41, g);
    bear(ctx, x + 34, g);
    STACKS.forEach((count, i) => coinStack(ctx, x - 146 + i * 11, g, count));
  },

  lamps(g) {
    const x = zoneX('keep');
    return [
      ...[-97, -78, 70, 89].map((dx, i) => ({ zone: 'keep' as const, x: x + dx, y: g - 27, w: 8, h: 18, color: WINDOW, at: 0.12 + i * 0.05 })),
      { zone: 'keep', x: x - 7, y: g - 34, w: 14, h: 26, color: '#4ce8c8', at: 0.1 },
    ];
  },

  paintBehind: drawSkyline,

  paintFront(frame) {
    const { ctx, x, g, time, night, swing, reducedMotion, glow } = frame;
    const surge = swing.candles;

    for (const [i, { dx, up }] of desks.entries()) {
      const rising = surge > 0.05 || hash(i, Math.floor(time / 4 + hash(i, 3, 66)), 66) > 0.4;
      if (hash(i, 9, 66) < 0.2) continue;
      if (night > 0.3) rect(ctx, x + dx, g - up, 10, 11, '#1b3a55');
      rect(ctx, x + dx + 2, g - up + 3, 6, 4, rising ? '#1d8f78' : '#9c3550');
      rect(ctx, x + dx + 2, g - up + (rising ? 5 : 3), 2, 1, '#dffcf0');
      rect(ctx, x + dx + 4, g - up + 4, 2, 1, '#dffcf0');
      rect(ctx, x + dx + 6, g - up + (rising ? 3 : 5), 2, 1, '#dffcf0');
      rect(ctx, x + dx + 4, g - up + 7, 2, 2, '#54669b');
    }

    drawTicker(ctx, x - WALL + 2, g - TICKER_TOP, WALL * 2 - 4, time, surge);
    if (night > 0.3) for (const dx of [-70, 0, 70]) glow(x + dx, g - TICKER_TOP + 5, 26, '#2fbfa0', (0.05 + surge * 0.12) * night);

    // Footlights on the statues.
    if (night > 0.3) for (const dx of [-41, 34]) glow(x + dx, g - 16, 20, '#ffb347', 0.26 * night);

    drawFlag(frame);
    drawPhone(frame);
    drawChart(frame);
    drawAir(frame);
    if (surge > 0 && !reducedMotion) drawCoins(frame);
  },
};

function drawFlag({ ctx, x, g, time }: SceneFrame) {
  for (let i = 0; i < 13; i++) {
    const wave = Math.round(Math.sin(time * 4 - i * 0.6) * (i / 9));
    rect(ctx, x + 1 + i, g - TICKER_TOP - 36 + wave, 1, 7, Math.cos(time * 4 - i * 0.6) > 0.3 ? '#ffd766' : '#e8a020');
  }
}

/** A tiny order screen on the glowing handset. */
function drawPhone({ ctx, x, g, time, swing }: SceneFrame) {
  rect(ctx, x - 5, g - 32, 6, 1, '#0b4a4c');
  for (let i = 0; i < 4; i++) {
    const h = 4 + Math.round(hash(i, Math.floor(time * 1.5 + i / 4), 67) * 5 + swing.candles * 4);
    rect(ctx, x - 5 + i * 3, g - 17 - h, 2, h, i === 2 && swing.candles < 0.05 ? '#b83654' : '#0c6a5c');
  }
  rect(ctx, x - 5, g - 14, 10, 4, '#0b4a4c');
  rect(ctx, x - 2, g - 13, 4, 1, '#d8fff2');
}

/** The hero: candles on the chart wall, with the instruments a trader reads around them. */
function drawChart({ ctx, x: cx, g, time, night, progress, candles, swing, reducedMotion, glow }: SceneFrame) {
  const surge = swing.candles;
  const built = Math.min(1, 0.25 + progress * 1.5);
  const top = g - TOP;
  const foot = g - FOOT;
  if (surge > 0 && !reducedMotion) {
    ctx.globalAlpha = surge * 0.2;
    rect(ctx, cx - HALF, top, HALF * 2, TOP - FOOT, '#24c38f');
    ctx.globalAlpha = 1;
  }

  const bars = candles.map((candle, i) => {
    const jump = Math.round(Math.sin(candle.kick * Math.PI) * 9);
    const breathe = Math.sin(time * 1.3 + i) * 2;
    const body = Math.max(4, Math.round(candle.body * built));
    const bottom = Math.max(top + body + 8, Math.round(g - 40 - (candle.height + breathe) * built - jump));
    return { ...candle, x: cx + (i - 5) * 13, body, bottom, ramp: candle.up ? UP : DOWN };
  });

  // Resting orders down the left edge.
  for (let i = 0; i < 13; i++) {
    const w = 2 + Math.round(hash(i, Math.floor(time * 0.8 + hash(i, 2, 68)), 68) * 7 * built);
    rect(ctx, cx - HALF + 1, top + 5 + i * 6, w, 3, i < 6 ? '#6b2740' : '#14604f');
  }
  // Volume.
  for (const bar of bars) {
    const h = Math.round((2 + bar.body * 0.32) * built + bar.kick * 5);
    rect(ctx, bar.x - 4, foot - h, 9, h, bar.up ? '#12463f' : '#4a2038');
  }
  // Moving average through the middle of the last three candles.
  const average = bars.map((_, i) => {
    const run = bars.slice(Math.max(0, i - 2), i + 1);
    return run.reduce((sum, bar) => sum + bar.bottom - bar.body / 2, 0) / run.length;
  });
  for (let px = 0; px < 130; px++) {
    const i = Math.floor(px / 13);
    const t = (px % 13) / 13;
    const ease = t * t * (3 - 2 * t);
    rect(ctx, cx - 65 + px, average[i] + (average[i + 1] - average[i]) * ease, 1, 2, '#c08a2c');
  }
  // Price axis and the last price.
  for (let i = 0; i < 6; i++) write(ctx, String(160 - i * 10), cx + HALF - 12, top + 10 + i * 14, '#5f78ad');
  const last = bars[bars.length - 1];
  const price = last.up ? last.bottom - last.body : last.bottom;
  for (let px = -HALF; px < HALF - 14; px += 4) rect(ctx, cx + px, price, 2, 1, last.ramp[1]);
  rect(ctx, cx + HALF - 14, price - 4, 14, 9, last.ramp[0]);
  rect(ctx, cx + HALF - 14, price - 4, 1, 9, last.ramp[1]);
  write(ctx, String(Math.round(160 - ((price - top - 12) / 14) * 10)), cx + HALF - 12, price - 2, '#ffffff');

  for (const { x, body, bottom, ramp: [dark, base, light] } of bars) {
    rect(ctx, x, bottom - body - 6, 1, body + 12, light);
    rect(ctx, x - 4, bottom - body, 9, body, dark);
    rect(ctx, x - 3, bottom - body + 1, 7, body - 2, base);
    rect(ctx, x - 3, bottom - body + 1, 2, body - 2, light);
    if (night > 0.3) glow(x, bottom - body / 2, 13, base, 0.16 * night);
  }
}

/** Small moves that lift off the roof, and glints on the metal. */
function drawAir({ ctx, x, g, time, night, swing, reducedMotion }: SceneFrame) {
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.07 + i / 3) % 1;
    const lap = Math.floor(time * 0.07 + i / 3);
    const up = swing.candles > 0.05 || hash(i, lap, 69) > 0.35;
    const px = x - 128 + i * 34 + Math.round(hash(i, lap, 70) * 8);
    const py = g - 162 - Math.round(t * 46);
    ctx.globalAlpha = Math.sin(t * Math.PI) * (night > 0.5 ? 0.5 : 0.7);
    const color = night > 0.5 ? (up ? '#7ff0cc' : '#ff98a4') : up ? '#0a5f56' : '#94304c';
    arrow(ctx, px, py, up, color);
    write(ctx, `${(hash(i, lap, 71) * 3).toFixed(1)}%`, px + 9, py, color);
    ctx.globalAlpha = 1;
  }
  if (reducedMotion) return;
  const spots = [[-144, 8], [-131, 14], [-120, 23], [-29, 31], [32, 33], [-3, TICKER_TOP + 14]];
  spots.forEach(([dx, up], i) => glint(ctx, x + dx, g - up, ((time * 0.35 + i * 0.37) % 1) * 5));
}

/** Coins jump out of the chart and drop to the steps. */
function drawCoins({ ctx, x, g, swing }: SceneFrame) {
  const since = (1 - swing.candles) / 0.55;
  for (let i = 0; i < 16; i++) {
    const t = since - hash(i, 1, 72) * 0.3;
    if (t < 0) continue;
    const speed = 90 + hash(i, 2, 72) * 75;
    const y = -44 - speed * t + 130 * t * t;
    const cx = x + (hash(i, 3, 72) - 0.5) * 110 + (hash(i, 4, 72) - 0.5) * 60 * t;
    if (y > -3) glint(ctx, Math.round(cx), g - 3, (t - 0.9) * 1.6);
    else coin(ctx, Math.round(cx), Math.round(g + y), t * 14 + i);
  }
}
