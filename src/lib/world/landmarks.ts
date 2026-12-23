import { arch, battlements, bricks, Ctx, hash, Ramp, rect, roof } from './draw';
import { autumnTree, pine } from './scenery';
import { WORLD_WIDTH, ZoneId, zoneX } from './zones';

export const LAKE_DEPTH = 20;

/** The lake narrows towards its bed in uneven steps. */
export const lakeHalfWidth = (row: number) =>
  Math.round(64 - (row / LAKE_DEPTH) ** 2.2 * 34 - (hash(row >> 1, 2, 30) - 0.5) * 5);

/** A light painted over the landmark so it still shines at night. */
export interface Lamp {
  zone: ZoneId;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  /** Section progress at which the lamp switches on. */
  at: number;
}

const STONE: Ramp = ['#34384f', '#50566f', '#737b94', '#99a1b6', '#c6ccd9'];
const SAND: Ramp = ['#57402f', '#80604a', '#ad8761', '#cfac7e', '#ecd3a4'];
const SLATE: Ramp = ['#1c2a57', '#29408a', '#3d5cb4', '#7391dc'];
const CLAY: Ramp = ['#5a231f', '#8a3a2b', '#b5553a', '#dc8456'];
const PLASTER: Ramp = ['#8d7f78', '#b7a898', '#d9cab2', '#efe4cd', '#fbf5e6'];
const WOOD: Ramp = ['#26160f', '#432817', '#643e23', '#8a5932', '#b27c48'];
const GOLD = '#fabc2d';
const NAVY = '#254194';
const VOID = '#141329';
const WINDOW = '#ffd36b';

function terrain(ctx: Ctx, ground: number, height: number) {
  rect(ctx, 0, ground, WORLD_WIDTH, height - ground, '#3a2a25');
  rect(ctx, 0, ground + 14, WORLD_WIDTH, height - ground, '#2c2020');
  for (let x = 0; x < WORLD_WIDTH; x++) {
    const r = hash(x, 0, 21);
    const depth = 4 + Math.round(Math.sin(x / 7) + r * 2);
    rect(ctx, x, ground, 1, depth, '#3c7a3e');
    rect(ctx, x, ground, 1, 2, '#6cb04a');
    rect(ctx, x, ground + depth, 1, 1, '#22452c');
    if (r > 0.8) rect(ctx, x, ground - 1 - Math.round((r - 0.8) * 10), 1, 3, r > 0.92 ? '#93cc5a' : '#4f9343');
    if (r < 0.05) rect(ctx, x, ground + 8 + Math.round(r * 300), 3, 2, '#5b4a45');
    if (hash(x, 1, 22) > 0.985) rect(ctx, x, ground - 4, 2, 2, ['#ffd84a', '#f5f1ff', '#ff8a7a'][x % 3]);
  }
}

/** Swaps the grass for paving under built-up places. */
function paving(ctx: Ctx, from: number, to: number, ground: number, ramp: Ramp) {
  rect(ctx, from, ground - 1, to - from, 9, ramp[1]);
  rect(ctx, from, ground - 1, to - from, 1, ramp[4]);
  for (let x = from; x < to; x += 13) {
    rect(ctx, x, ground, 1, 4, ramp[0]);
    rect(ctx, x + 6, ground + 4, 1, 4, ramp[0]);
  }
  rect(ctx, from, ground + 4, to - from, 1, ramp[0]);
  rect(ctx, from, ground + 8, to - from, 1, ramp[0]);
}

function banner(ctx: Ctx, x: number, y: number, h: number) {
  rect(ctx, x - 1, y - 1, 14, 2, GOLD);
  rect(ctx, x, y + 1, 12, h, NAVY);
  rect(ctx, x, y + 1, 2, h, '#4767c4');
  rect(ctx, x + 10, y + 1, 2, h, '#182c69');
  for (let i = 0; i < 6; i++) rect(ctx, x + i, y + h + 1, 12 - i * 2, 1, NAVY);
  for (let i = 0; i < 4; i++) {
    rect(ctx, x + 6 - i, y + 6 + i, i * 2, 1, GOLD);
    rect(ctx, x + 3 + i, y + 10 + i, 6 - i * 2, 1, GOLD);
  }
}

function arena(ctx: Ctx, g: number) {
  const x = zoneX('arena');
  paving(ctx, x - 190, x + 190, g, SAND);
  bricks(ctx, x - 156, g - 42, 312, 42, SAND);
  battlements(ctx, x - 156, g - 42, 312, SAND);
  bricks(ctx, x - 104, g - 78, 208, 78, SAND);
  battlements(ctx, x - 104, g - 78, 208, SAND);
  for (let i = -4; i <= 4; i++) if (i) arch(ctx, x + i * 22 - 5, g - 68, 11, 17, VOID, SAND[4]);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) arch(ctx, x + side * (124 + i * 18) - 5, g - 30, 11, 20, VOID, SAND[4]);
    bricks(ctx, x + side * 34 - 9, g - 100, 18, 100, SAND);
    battlements(ctx, x + side * 34 - 9, g - 100, 18, SAND);
    banner(ctx, x + side * 34 - 6, g - 88, 26);
    banner(ctx, x + side * 88 - 6, g - 46, 22);
  }
  bricks(ctx, x - 25, g - 88, 50, 88, SAND);
  arch(ctx, x - 17, g - 48, 34, 48, VOID, SAND[4]);
  // Portcullis.
  for (let i = -12; i <= 12; i += 6) rect(ctx, x + i, g - 44 + Math.abs(i) / 3, 2, 18, '#4c4a66');
  rect(ctx, x - 15, g - 34, 30, 2, '#4c4a66');
  // Crossed-blades crest above the gate.
  for (let i = 0; i < 16; i++) {
    rect(ctx, x - 8 + i, g - 74 + i, 2, 2, i > 11 ? GOLD : '#e8edf6');
    rect(ctx, x + 7 - i, g - 74 + i, 2, 2, i > 11 ? GOLD : '#b7c0d4');
  }
}

function wilds(ctx: Ctx, g: number) {
  const x = zoneX('wilds');
  pine(ctx, x - 118, g + 1, 92, 3);
  pine(ctx, x - 92, g + 1, 66, 8);
  autumnTree(ctx, x + 116, g + 1, 78, 5);
  pine(ctx, x + 146, g + 1, 84, 12);
  // Lake bed; the moving water is drawn live.
  for (let row = 0; row < LAKE_DEPTH; row++) {
    const half = lakeHalfWidth(row);
    rect(ctx, x - half - 4, g + row, half * 2 + 8, 1, '#8a6a48');
    rect(ctx, x - half - 1, g + row, half * 2 + 2, 1, '#1a4a7c');
  }
  for (let i = 0; i < 14; i++) {
    const rx = x - 74 + (i % 7) * 3 + (i > 6 ? 134 : 0);
    const h = 5 + Math.floor(hash(i, 3) * 9);
    rect(ctx, rx, g - h, 1, h + 2, '#5f9c4a');
    if (i % 3 === 0) rect(ctx, rx, g - h - 3, 1, 4, '#8a5932');
  }
}

function tower(ctx: Ctx, g: number) {
  const x = zoneX('tower');
  paving(ctx, x - 58, x + 58, g, STONE);
  bricks(ctx, x - 50, g - 34, 100, 34, STONE);
  battlements(ctx, x - 50, g - 34, 100, STONE);
  bricks(ctx, x - 22, g - 128, 44, 128, STONE);
  bricks(ctx, x - 28, g - 138, 56, 12, STONE);
  battlements(ctx, x - 28, g - 138, 56, STONE);
  arch(ctx, x - 9, g - 26, 18, 26, WOOD[1], STONE[4]);
  rect(ctx, x + 4, g - 13, 2, 2, GOLD);
  for (let i = 0; i < 3; i++) arch(ctx, x - 4, g - 114 + i * 28, 8, 14, VOID, STONE[4]);
  // Lattice mast that carries the dish.
  for (let i = 0; i < 36; i++) {
    const s = Math.round(7 - i / 6);
    rect(ctx, x - s, g - 138 - i, 1, 1, '#c6ccd9');
    rect(ctx, x + s, g - 138 - i, 1, 1, '#737b94');
    if (i % 6 === 0) rect(ctx, x - s, g - 138 - i, s * 2, 1, '#99a1b6');
  }
}

function keep(ctx: Ctx, g: number) {
  const x = zoneX('keep');
  paving(ctx, x - 104, x + 104, g, STONE);
  bricks(ctx, x - 96, g - 30, 192, 30, STONE);
  battlements(ctx, x - 96, g - 30, 192, STONE);
  for (const side of [-1, 1]) {
    const tx = x + side * 90;
    bricks(ctx, tx - 13, g - 66, 26, 66, STONE);
    roof(ctx, tx, g - 92, 18, 26, SLATE);
    rect(ctx, tx, g - 101, 1, 10, '#c6ccd9');
    rect(ctx, tx + 1, g - 101, 8, 5, GOLD);
    arch(ctx, tx - 4, g - 52, 8, 13, VOID, STONE[4]);
  }
  // A glowing handset set into the gatehouse: the keep went mobile.
  bricks(ctx, x - 20, g - 44, 40, 44, STONE);
  rect(ctx, x - 9, g - 37, 18, 32, '#10142c');
  rect(ctx, x - 8, g - 38, 16, 34, '#10142c');
  rect(ctx, x - 2, g - 36, 4, 1, '#5c6484');
}

function academy(ctx: Ctx, g: number) {
  const x = zoneX('academy');
  paving(ctx, x - 92, x + 92, g, PLASTER);
  bricks(ctx, x - 80, g - 54, 160, 54, PLASTER);
  roof(ctx, x - 52, g - 72, 34, 18, CLAY);
  roof(ctx, x + 52, g - 72, 34, 18, CLAY);
  bricks(ctx, x - 20, g - 98, 40, 98, PLASTER);
  roof(ctx, x, g - 122, 27, 24, CLAY);
  rect(ctx, x, g - 131, 1, 10, GOLD);
  arch(ctx, x - 12, g - 92, 24, 26, VOID, PLASTER[4]);
  arch(ctx, x - 9, g - 30, 18, 30, WOOD[2], PLASTER[4]);
  rect(ctx, x, g - 26, 1, 26, WOOD[0]);
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) arch(ctx, x + side * (32 + i * 17) - 5, g - 42, 10, 18, VOID, PLASTER[4]);
  for (const side of [-1, 1]) rect(ctx, x + side * 15 - 2, g - 62, 4, 62, PLASTER[3]);
}

function forge(ctx: Ctx, g: number) {
  const x = zoneX('forge');
  paving(ctx, x - 96, x + 96, g, STONE);
  bricks(ctx, x + 44, g - 104, 20, 104, STONE);
  battlements(ctx, x + 44, g - 104, 20, STONE);
  bricks(ctx, x - 70, g - 46, 140, 46, STONE);
  roof(ctx, x, g - 80, 84, 34, CLAY);
  arch(ctx, x + 8, g - 36, 36, 36, VOID, STONE[4]);
  for (let i = 0; i < 4; i++) {
    rect(ctx, x - 60 + i * 13, g - 38, 1, 20, '#c6ccd9');
    rect(ctx, x - 62 + i * 13, g - 22, 5, 2, GOLD);
    rect(ctx, x - 60 + i * 13, g - 20, 1, 5, WOOD[3]);
  }
}

function house(ctx: Ctx, x: number, g: number, w: number, h: number, roofRamp: Ramp) {
  bricks(ctx, x - w / 2, g - h, w, h, PLASTER);
  for (const bx of [-w / 2, w / 2 - 3]) rect(ctx, x + bx, g - h, 3, h, WOOD[2]);
  rect(ctx, x - w / 2, g - h * 0.55, w, 3, WOOD[2]);
  roof(ctx, x, g - h - w * 0.5, w / 2 + 7, w * 0.5, roofRamp);
  arch(ctx, x - 6, g - 21, 12, 21, WOOD[1], WOOD[3]);
}

function village(ctx: Ctx, g: number) {
  const x = zoneX('village');
  autumnTree(ctx, x - 168, g + 1, 70, 4);
  paving(ctx, x - 140, x + 150, g, SAND);
  house(ctx, x - 98, g, 54, 48, SLATE);
  house(ctx, x - 22, g, 62, 60, CLAY);
  house(ctx, x + 62, g, 50, 44, SLATE);
  // Signpost pointing on to the frontier.
  rect(ctx, x + 118, g - 38, 3, 38, WOOD[2]);
  for (let i = 0; i < 2; i++) {
    rect(ctx, x + 106, g - 36 + i * 12, 26, 8, WOOD[3]);
    rect(ctx, x + 106, g - 36 + i * 12, 26, 1, WOOD[4]);
    rect(ctx, x + 132, g - 34 + i * 12, 3, 4, WOOD[3]);
  }
}

function frontier(ctx: Ctx, g: number) {
  const x = zoneX('frontier');
  const RUIN: Ramp = ['#251d42', '#3b3064', '#574a8c', '#7b6cb6', '#b0a2e6'];
  paving(ctx, x - 84, x + 84, g, RUIN);
  rect(ctx, x - 50, g - 6, 100, 6, RUIN[2]);
  rect(ctx, x - 50, g - 6, 100, 1, RUIN[4]);
  for (const [dx, h] of [[-112, 40], [-74, 78], [58, 78], [98, 32]]) {
    bricks(ctx, x + dx, g - h, 16, h, RUIN);
    for (let i = 0; i < 3; i++) rect(ctx, x + dx + 6, g - h + 10 + i * 9, 3, 4, '#c684ff');
  }
  bricks(ctx, x - 80, g - 90, 46, 13, RUIN);
  bricks(ctx, x + 34, g - 90, 46, 13, RUIN);
}

function camp(ctx: Ctx, g: number) {
  const x = zoneX('camp');
  pine(ctx, x - 132, g + 1, 98, 6);
  pine(ctx, x + 126, g + 1, 80, 9);
  pine(ctx, x + 150, g + 1, 104, 2);
  const tx = x + 64;
  for (let row = 0; row < 44; row++) {
    const s = Math.round((row / 44) * 36);
    rect(ctx, tx - s, g - 44 + row, s * 2, 1, NAVY);
    rect(ctx, tx - s, g - 44 + row, Math.round(s * 0.7), 1, '#3a5ab8');
    const door = Math.round((row / 44) * 12);
    rect(ctx, tx - door, g - 44 + row, door * 2, 1, row > 14 ? VOID : '#3a5ab8');
  }
  rect(ctx, tx - 1, g - 50, 2, 8, WOOD[3]);
  rect(ctx, x - 70, g - 8, 34, 8, WOOD[2]);
  rect(ctx, x - 70, g - 8, 34, 2, WOOD[4]);
  rect(ctx, x - 40, g - 7, 4, 6, '#d8a464');
}

export function paintLandmarks(ctx: Ctx, ground: number, height: number) {
  terrain(ctx, ground, height);
  for (const paint of [arena, wilds, tower, keep, academy, forge, village, frontier, camp]) paint(ctx, ground);
}

/** Lamps light up one after another while the reader scrolls through a section. */
export function buildLamps(g: number): Lamp[] {
  const lamps: Lamp[] = [];
  const add = (zone: ZoneId, dx: number, y: number, w: number, h: number, at: number, color = WINDOW) =>
    lamps.push({ zone, x: zoneX(zone) + dx, y, w, h, color, at });

  for (let i = 0; i < 3; i++) add('tower', -2, g - 54 - i * 28, 4, 9, 0.2 + i * 0.12, '#8fd8ff');
  add('tower', 0, g - 175, 2, 2, 0, '#ff6a5a');
  for (const side of [-1, 1]) {
    add('keep', side * 90 - 2, g - 48, 4, 8, 0.15);
    for (let i = 0; i < 3; i++) add('academy', side * (32 + i * 17) - 3, g - 38, 6, 13, 0.12 + i * 0.13 + (side + 1) * 0.04);
  }
  add('keep', -7, g - 34, 14, 26, 0.1, '#4ce8c8');
  add('forge', 14, g - 24, 24, 24, 0, '#ff8a2a');
  [[-98, 48], [-22, 60], [62, 44]].forEach(([dx, h], i) => {
    add('village', dx - 18, g - h + 6, 8, 9, 0.05 + i * 0.1);
    add('village', dx + 10, g - h + 6, 8, 9, 0.1 + i * 0.1);
  });
  return lamps;
}
