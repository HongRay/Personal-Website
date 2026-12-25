import { createSurface, Ctx, hash, rect } from '../draw';
import { zoneX } from '../zones';
import { paving } from './kit';
import type { SceneFrame, ZoneScene } from './scene';
import { drawDrone, drawLock, Drone, fly, jamming } from './tower-drones';
import {
  beamAntenna, BEACON, CYAN, directionFinder, FAR, farBlock, farDish, farWindows, GLASS, glass, hull, lattice, PANEL, panelArray, panelCell,
  radome, STEEL, whip,
} from './tower-parts';

/** The spectrum display on the shaft, from the zone centre and the ground. */
const SCREEN = { x: -11, y: -102, w: 22, h: 40, trace: 13 };
const PANEL_AT = { x: -92, y: -50 };
const RADAR = { x: -37, y: -44 };
const MAST = { x: 86, h: 142 };

/** Progress at which the left and right wing light up. */
const WINGS = [0.04, 0.14];

const FAR_BLOCKS = [
  [-126, 34, 30], [-96, 26, 44], [-72, 42, 24], [-34, 24, 52], [-12, 40, 34], [26, 30, 46], [54, 46, 26], [98, 32, 38],
] as const;
const FAR_MASTS = [[-104, 86], [-64, 112]] as const;
const SPIRE = { x: -26, h: 138 };

/** How much of the station is running: dark ahead of the reader, awake once they are through. */
function powerOf({ active, progress, x, width }: SceneFrame) {
  if (active) return progress;
  return x > width / 2 ? 0 : 1;
}

/** A tall far tower with stacked saucers, like the ones that watch over big cities. */
function spire(ctx: Ctx, cx: number, g: number) {
  const top = g - SPIRE.h;
  for (let y = top; y < g; y++) {
    const t = (y - top) / SPIRE.h;
    const s = t < 0.2 ? 0 : t < 0.32 ? 1 : Math.round(2 + (t - 0.32) ** 2 * 11);
    rect(ctx, cx - s, y, s * 2 + 1, 1, FAR[2]);
    rect(ctx, cx - s, y, Math.max(1, s), 1, FAR[3]);
    rect(ctx, cx + s, y, 1, 1, FAR[1]);
  }
  for (const [dy, s] of [[44, 7], [49, 11], [54, 8]]) {
    rect(ctx, cx - s, top + dy, s * 2 + 1, 4, FAR[1]);
    rect(ctx, cx - s, top + dy, s * 2 + 1, 1, FAR[4]);
    rect(ctx, cx - s, top + dy + 1, s, 2, FAR[3]);
  }
}

/** Live picture for the display: a trace on top, its history scrolling down below. */
let display: { canvas: HTMLCanvasElement; ctx: Ctx; image: ImageData } | undefined;
const HEAT = [[8, 16, 44], [14, 40, 96], [22, 92, 150], [48, 178, 190], [150, 236, 150], [255, 232, 110], [255, 120, 70]];

/** Signal strength in one column at one tick: a noise floor, a steady carrier and a hopping drone link. */
function level(column: number, tick: number, jam: number) {
  const noise = hash(column, tick, 31) * 0.22;
  const bump = (at: number, width: number, power: number) => Math.max(0, 1 - Math.abs(column - at) / width) * power;
  const hop = 11 + Math.floor(hash(tick >> 2, 5, 32) * 8);
  const signal = noise + bump(5, 2, 0.75) + bump(hop, 1.6, 0.95) + bump(15, 6, 0.18);
  return Math.min(1, signal + jam * (0.55 + hash(column, tick, 33) * 0.4));
}

function paintDisplay({ ctx, x, g, time, swing, reducedMotion }: SceneFrame) {
  if (!display) {
    const [canvas, own] = createSurface(SCREEN.w, SCREEN.h);
    display = { canvas, ctx: own, image: own.createImageData(SCREEN.w, SCREEN.h) };
  }
  const { data } = display.image;
  const put = (px: number, py: number, c: number[]) => {
    const i = (py * SCREEN.w + px) * 4;
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
  };
  const tick = Math.floor(time * 9);
  const jam = reducedMotion ? 0 : jamming(swing.dish, 0);
  for (let col = 0; col < SCREEN.w; col++) {
    const peak = SCREEN.trace - 2 - Math.round(level(col, tick, jam) * (SCREEN.trace - 4));
    for (let row = 0; row < SCREEN.trace; row++) {
      const grid = row % 4 === 1 || col % 5 === 0;
      put(col, row, row === peak ? [230, 255, 190] : row > peak && row < SCREEN.trace - 1 ? [26, 110, 104] : grid ? [16, 44, 66] : [8, 20, 36]);
    }
    for (let row = SCREEN.trace; row < SCREEN.h; row++) {
      // Rows from before the poke stay clean; the jammed ones fade as the energy runs out.
      const back = row - SCREEN.trace;
      const energy = swing.dish + (back / 9) * 0.55;
      const then = reducedMotion || energy > 1 ? 0 : jamming(energy, 0) * Math.min(1, swing.dish * 3);
      put(col, row, HEAT[Math.min(HEAT.length - 1, Math.floor(level(col, tick - back, then) * HEAT.length))]);
    }
  }
  display.ctx.putImageData(display.image, 0, 0);
  ctx.drawImage(display.canvas, x + SCREEN.x, g + SCREEN.y);
}

/** The dish keeps scanning, and shudders when it fires. */
function paintDish({ ctx, x, g, time, night, swing, reducedMotion, glow }: SceneFrame) {
  const y = g - 180;
  const shake = reducedMotion ? 0 : Math.sin(time * 26) * swing.dish * 3;
  const tilt = Math.round(Math.sin(time * 0.7) * 3 + shake);
  if (swing.dish > 0) glow(x, y - 6, 26, CYAN, swing.dish * (0.2 + night * 0.3));
  rect(ctx, x - 3, y + 8, 7, 4, STEEL[2]);
  rect(ctx, x - 3, y + 8, 7, 1, STEEL[4]);
  for (let i = -15; i <= 15; i++) {
    const depth = Math.round((1 - (i / 15) ** 2) * 10);
    const shift = Math.round((i * tilt) / 9);
    rect(ctx, x + i, y + shift, 1, depth + 1, i < -4 ? '#f2f8ff' : i < 6 ? '#c3d3e8' : '#8fa5c4');
    if (i % 5 === 0) rect(ctx, x + i, y + shift + 1, 1, depth, i < -4 ? '#c3d3e8' : '#7389ab');
    rect(ctx, x + i, y + shift + depth, 1, 2, '#47587a');
    rect(ctx, x + i, y + shift, 1, 1, swing.dish > 0.3 || Math.abs(i) > 12 ? '#dffaff' : CYAN);
  }
  const feed = x - Math.round(tilt / 3);
  // Struts carry the feed horn over the middle of the bowl.
  for (let i = 0; i < 9; i++) {
    rect(ctx, x - 9 + i, y - i + Math.round((-9 * tilt) / 9 * (1 - i / 9)), 1, 1, '#7389ab');
    rect(ctx, x + 9 - i, y - i + Math.round((9 * tilt) / 9 * (1 - i / 9)), 1, 1, '#7389ab');
  }
  rect(ctx, feed - 1, y - 11, 3, 4, '#eaf4ff');
  rect(ctx, feed - 1, y - 8, 3, 1, '#47587a');
  rect(ctx, feed, y - 13, 1, 2, swing.dish > 0.3 ? '#ffffff' : BEACON);
}

/** A slow search beam from the little radar, with a fading trail. */
function paintSweep({ ctx, x, g, time }: SceneFrame, power: number) {
  const ox = x + RADAR.x;
  const oy = g + RADAR.y;
  const swingAt = (t: number) => -Math.PI / 2 + Math.sin(t * 0.55) * 1.25;
  for (let trail = 5; trail >= 0; trail--) {
    const angle = swingAt(time - trail * 0.07);
    ctx.globalAlpha = 0.42 * power * (1 - trail / 6);
    for (let r = 14 + (trail % 2) * 2; r < 150; r += 4)
      rect(ctx, ox + Math.cos(angle) * r, oy + Math.sin(angle) * r, trail ? 1 : 2, 1, CYAN);
  }
  ctx.globalAlpha = 1;
}

/** The drone that circles the tower passes behind it, then in front. */
function orbiter(frame: SceneFrame) {
  const angle = frame.time * 0.5 + 1;
  const drone = fly(frame, 2, 'mid', frame.x + Math.cos(angle) * 60, frame.g - 146 + Math.sin(angle) * 9, -Math.sin(angle) * 30);
  return { drone, front: Math.sin(angle) > 0 };
}

function patrols(frame: SceneFrame): Drone[] {
  const { x, g, time } = frame;
  return [
    fly(frame, 1, 'big', x + 58 + Math.sin(time * 0.42) * 38, g - 116 + Math.sin(time * 0.84 + 0.6) * 9, Math.cos(time * 0.42) * 17),
    fly(frame, 3, 'mid', x - 72 + Math.sin(time * 0.33 + 2) * 22, g - 118 + Math.sin(time * 0.66) * 8, Math.cos(time * 0.33 + 2) * 7),
  ];
}

export const tower: ZoneScene = {
  zone: 'tower',

  paintBackdrop(ctx, cx, g) {
    for (const [dx, h] of FAR_MASTS) {
      lattice(ctx, cx + dx, g, h, 6, 1, FAR);
      for (const at of [0.62, 0.78]) {
        rect(ctx, cx + dx - 4, g - Math.round(h * at), 3, 6, FAR[3]);
        rect(ctx, cx + dx + 3, g - Math.round(h * at) + 2, 3, 6, FAR[1]);
      }
    }
    spire(ctx, cx + SPIRE.x, g);
    farDish(ctx, cx + 88, g, 44, 12);
    farDish(ctx, cx - 60, g, 38, 10);
    FAR_BLOCKS.forEach(([dx, w, h], i) => farBlock(ctx, cx + dx, g + 2, w, h, i + 1));
  },

  paintLandmark(ctx, g) {
    const x = zoneX('tower');
    paving(ctx, x - 98, x + 132, g, STEEL);
    for (let i = -90; i < 128; i += 26) rect(ctx, x + i, g + 1, 6, 1, CYAN);

    // Antennas behind the buildings first.
    lattice(ctx, x + MAST.x, g, MAST.h, 8, 2, STEEL, 9);
    for (const at of [86, 108]) {
      for (const side of [-1, 1]) {
        rect(ctx, x + MAST.x + side * 7 - 1, g - at - 13, 4, 14, side < 0 ? STEEL[4] : STEEL[3]);
        rect(ctx, x + MAST.x + side * 7 + 2, g - at - 13, 1, 14, STEEL[1]);
      }
      rect(ctx, x + MAST.x - 6, g - at - 7, 13, 1, STEEL[3]);
    }
    rect(ctx, x + MAST.x, g - MAST.h - 8, 1, 8, STEEL[4]);
    directionFinder(ctx, x + 58, g, 78);
    radome(ctx, x + 112, g, 26, 16);
    panelArray(ctx, x + PANEL_AT.x, g + PANEL_AT.y, g);

    // Shaft: wide at the foot, slim under the deck.
    hull(ctx, x, g - 116, g, (row) => 14 + (row / 116) ** 3 * 14, 12);

    // Low wings with a bright eave and a slit of glass.
    hull(ctx, x, g - 30, g, (row) => 47 + row * 0.2, 10);
    rect(ctx, x - 48, g - 31, 96, 2, STEEL[4]);
    rect(ctx, x - 48, g - 29, 96, 1, STEEL[0]);
    for (const side of [-1, 1]) glass(ctx, x + side * 31 - 13, g - 23, 26, 10);

    // Blast door with a lit frame.
    rect(ctx, x - 13, g - 26, 26, 26, STEEL[0]);
    rect(ctx, x - 12, g - 25, 24, 25, STEEL[4]);
    rect(ctx, x - 10, g - 23, 20, 23, STEEL[1]);
    for (let i = 0; i < 4; i++) rect(ctx, x - 9, g - 20 + i * 5, 18, 1, STEEL[2]);
    rect(ctx, x, g - 23, 1, 23, STEEL[0]);
    for (let i = -10; i < 10; i++) rect(ctx, x + i, g - 3, 1, 3, ((i + 20) >> 1) % 3 ? STEEL[0] : '#fabc2d');

    // Display housing.
    rect(ctx, x + SCREEN.x - 3, g + SCREEN.y - 3, SCREEN.w + 6, SCREEN.h + 6, STEEL[0]);
    rect(ctx, x + SCREEN.x - 2, g + SCREEN.y - 2, SCREEN.w + 4, SCREEN.h + 4, STEEL[3]);
    rect(ctx, x + SCREEN.x - 2, g + SCREEN.y - 2, SCREEN.w + 4, 1, STEEL[5]);
    rect(ctx, x + SCREEN.x, g + SCREEN.y, SCREEN.w, SCREEN.h, GLASS[0]);

    // Command deck: flared belly, wraparound glass, sloped roof.
    hull(ctx, x, g - 118, g - 109, (row) => 33 - (row / 9) ** 1.4 * 18);
    rect(ctx, x - 35, g - 120, 70, 2, STEEL[4]);
    glass(ctx, x - 34, g - 130, 68, 10);
    for (let i = -34; i <= 34; i += 17) rect(ctx, x + i - (i > 0 ? 1 : 0), g - 130, 1, 10, STEEL[3]);
    hull(ctx, x, g - 137, g - 130, (row) => 25 + row * 1.7);
    rect(ctx, x - 25, g - 138, 50, 1, STEEL[5]);

    // Roof antennas and the mast that carries the dish.
    whip(ctx, x - 23, g - 137, 27);
    whip(ctx, x - 17, g - 137, 18);
    rect(ctx, x + 20, g - 154, 1, 17, STEEL[4]);
    beamAntenna(ctx, x + 18, g - 154, 22, 1, 7, 2, 3);
    lattice(ctx, x, g - 137, 33, 7, 2, STEEL, 6);

    // Pole for the turning radar on the left wing, and a yagi on the shaft.
    rect(ctx, x + RADAR.x - 1, g + RADAR.y, 3, 14, STEEL[2]);
    rect(ctx, x + RADAR.x - 1, g + RADAR.y, 1, 14, STEEL[4]);
    rect(ctx, x + RADAR.x - 4, g - 33, 9, 2, STEEL[3]);
    beamAntenna(ctx, x - 15, g - 88, 24, -1, 6, 3, 4);
  },

  lamps(g) {
    const x = zoneX('tower');
    const lamp = (dx: number, dy: number, w: number, h: number, at: number, color = '#8fe9ff') => ({ zone: 'tower' as const, x: x + dx, y: g - dy, w, h, color, at });
    return [
      ...[-33, 29].map((dx, i) => lamp(dx, 20, 4, 4, WINGS[i])),
      lamp(-1, 50, 2, 14, 0.22),
      ...[-27, -10, 7, 24].map((dx, i) => lamp(dx, 128, 3, 6, 0.3 + i * 0.06)),
      lamp(0, 171, 2, 2, 0, '#ff6a5a'),
    ];
  },

  paintBehind(frame) {
    const { ctx, backdropX: bx, x, g, time, night, reducedMotion } = frame;
    const blink = (seed: number) => reducedMotion || (time * 0.6 + seed * 0.29) % 1 < 0.5;
    if (night > 0.05) {
      ctx.globalAlpha = night;
      FAR_BLOCKS.forEach(([dx, w, h], i) => {
        for (const slot of farWindows(bx + dx, g + 2, w, h, i + 1)) if (slot.lit) rect(ctx, slot.x, slot.y, 2, 1, i % 3 ? '#7fd8f2' : '#ffd98a');
      });
      ctx.globalAlpha = 1;
    }
    const lights = [...FAR_MASTS.map(([dx, h]) => [bx + dx, g - h - 1]), [bx + SPIRE.x, g - SPIRE.h - 1], [bx + SPIRE.x, g - SPIRE.h + 42]];
    lights.forEach(([lx, ly], i) => {
      rect(ctx, lx, ly, 2, 2, blink(i) ? BEACON : '#7a3440');
      if (blink(i) && night > 0.3) frame.glow(lx + 1, ly + 1, 7, BEACON, 0.5 * night);
    });

    // Distant traffic, and a high patrol where the screen is tall enough for one.
    const farAt = [[-86, -128, 26, 0.3], [40, -152, 46, 0.21], [100, -112, 24, 0.27]];
    farAt.forEach(([dx, dy, reach, speed], i) => {
      const phase = time * speed + i * 2.2;
      drawDrone(frame, fly(frame, 4 + i, 'far', bx + dx + Math.sin(phase) * reach, g + dy + Math.sin(phase * 2 + 1) * 6, Math.cos(phase) * reach * speed * 3));
    });
    if (g > 300)
      drawDrone(frame, fly(frame, 7, 'mid', x + Math.sin(time * 0.31) * 62, g - 238 + Math.sin(time * 0.62 + 1) * 10, Math.cos(time * 0.31) * 19));

    const power = powerOf(frame);
    if (power > 0.2) paintSweep(frame, Math.min(1, (power - 0.2) * 5));
    const { drone, front } = orbiter(frame);
    if (!front) drawDrone(frame, drone);
  },

  paintFront(frame) {
    const { ctx, x, g, time, night, swing, reducedMotion } = frame;
    const power = powerOf(frame);

    if (power > 0.12) {
      paintDisplay(frame);
      if (night > 0.05) frame.glow(x, g + SCREEN.y + 22, 26, '#3fd0c8', 0.2 * night);
    }
    // The windows either side of each wing lamp.
    [-33, 29].forEach((dx, i) => {
      if (power >= WINGS[i]) for (const side of [-8, 8]) rect(ctx, x + dx + side, g - 20, 4, 4, '#5cc4de');
    });
    // Light seams under the deck and the eaves come up with the power.
    if (power > 0.2) rect(ctx, x - 47, g - 28, 94, 1, CYAN);
    if (power > 0.3) rect(ctx, x - 34, g - 118, 68, 1, CYAN);

    // Flat panel elements ripple as the beam is steered.
    const jam = reducedMotion ? 0 : jamming(swing.dish, 0);
    if (power > 0.08)
      for (let row = 0; row < PANEL.rows; row++)
        for (let col = 0; col < PANEL.cols; col++) {
          const wave = Math.sin(time * 2.4 - (col + row * 0.6) * 1.1);
          if (wave < 0.1 && jam < 0.3) continue;
          const cell = panelCell(col, row);
          rect(ctx, x + PANEL_AT.x + cell.x, g + PANEL_AT.y + cell.y, 2, 2, jam > 0.3 || wave > 0.8 ? '#dffaff' : CYAN);
        }

    // The radar bar turns: its width follows the angle.
    const angle = time * 2.2;
    const half = Math.max(2, Math.round(Math.abs(Math.cos(angle)) * 11));
    const ry = g + RADAR.y - 5;
    rect(ctx, x + RADAR.x - half, ry, half * 2 + 1, 5, Math.sin(angle) > 0 ? '#b4c8de' : '#47587a');
    rect(ctx, x + RADAR.x - half, ry, half * 2 + 1, 1, '#eaf4ff');
    rect(ctx, x + RADAR.x - half, ry + 4, half * 2 + 1, 1, '#2d3a54');

    // Warning beacons on the big mast.
    [[MAST.x, MAST.h + 9], [MAST.x, 72], [58, 81]].forEach(([dx, dy], i) => {
      const on = reducedMotion || (time * 0.7 + i * 0.4) % 1 < 0.5;
      rect(ctx, x + dx, g - dy, 2, 2, on ? BEACON : '#7a3440');
      if (on && night > 0.3) frame.glow(x + dx + 1, g - dy + 1, 9, BEACON, 0.5 * night);
    });

    paintDish(frame);

    const flying = patrols(frame);
    const { drone, front } = orbiter(frame);
    if (front) drawDrone(frame, drone);
    for (const patrol of flying) drawDrone(frame, patrol);
    if (power > 0.2) drawLock(frame, front ? [...flying, drone] : flying);
  },
};
