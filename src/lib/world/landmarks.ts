import { arch, battlements, bricks, Ctx, hash, Ramp, rect, roof } from './draw';
import { flower, orchardTree, shrub, vine } from './grove';
import { autumnTree, pine } from './scenery';
import { SCENES } from './scenes';
import { CLAY, GOLD, Lamp, NAVY, paving, PLASTER, SAND, SLATE, STONE, VOID, WINDOW, WOOD } from './scenes/kit';
import { WORLD_WIDTH, ZoneId, zoneX } from './zones';

export const LAKE_DEPTH = 20;

/** The lake narrows towards its bed in uneven steps. */
export const lakeHalfWidth = (row: number) =>
  Math.round(64 - (row / LAKE_DEPTH) ** 2.2 * 34 - (hash(row >> 1, 2, 30) - 0.5) * 5);

function terrain(ctx: Ctx, ground: number, height: number) {
  const soil = ['#3b213e', '#623348', '#91494a', '#bb6949', '#ed9a54'];
  rect(ctx, 0, ground, WORLD_WIDTH, height - ground, soil[0]);
  // Irregular courses of rounded stones under the grassy lip.
  for (let row = 0; ground + row * 10 < height; row++) {
    const y = ground + row * 10;
    for (let x = -6 * (row % 2); x < WORLD_WIDTH;) {
      const w = 11 + Math.floor(hash(x, row, 17) * 12);
      const tone = row > 2 ? 1 : hash(x, row, 8) > 0.5 ? 2 : 1;
      rect(ctx, x + 2, y, w - 4, 10, soil[tone]);
      rect(ctx, x, y + 2, w - 1, 6, soil[tone]);
      rect(ctx, x + 1, y + 1, w - 3, 8, soil[tone]);
      rect(ctx, x + 2, y + 1, w - 5, 2, soil[tone + 1]);
      rect(ctx, x + 1, y + 2, 2, 4, soil[tone + 1]);
      rect(ctx, x + 3, y + 1, 4, 1, soil[tone + 2]);
      x += w;
    }
  }
  for (let x = 0; x < WORLD_WIDTH; x++) {
    const tuft = hash(x >> 2, 0, 21);
    const depth = 6 + Math.round(Math.sin(x / 4) * 1.5 + tuft * 3);
    rect(ctx, x, ground, 1, depth + 2, '#303040');
    rect(ctx, x, ground, 1, depth, '#19705a');
    rect(ctx, x, ground, 1, depth - 2, '#62bd45');
    rect(ctx, x, ground, 1, 2, '#c5ef57');
    if (hash(x, 3, 8) > 0.78) rect(ctx, x, ground - 2, 1, 3, '#97dd44');
    if (hash(x, 1, 22) > 0.977) flower(ctx, x, ground - 5, x % 2 ? '#fffbc4' : '#ff9aba');
  }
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

// The gatehouse and its tiled spires share a warm limestone palette.
const IVORY: Ramp = ['#644562', '#ad7873', '#e6b384', '#ffda96', '#fff3c5'];
const TILE = ['#302c5c', '#334680', '#2a74ab', '#1fadc1', '#60e0ce', '#bbffe4'];

function spire(ctx: Ctx, x: number, y: number, r: number) {
  const height = r * 2;
  const peak = y - height;
  rect(ctx, x - 1, peak - 14, 2, 17, '#682e4e');
  rect(ctx, x, peak - 14, 1, 17, GOLD);
  // A little forked pennant with a gold stitch along its top.
  for (let i = 1; i < 17; i++) {
    const top = peak - 13 + Math.round(Math.sin(i / 3));
    const bite = Math.max(0, i - 12);
    rect(ctx, x + i, top, 1, 8 - bite, '#962449');
    rect(ctx, x + i, top, 1, 6 - bite, '#f5484c');
    rect(ctx, x + i, top, 1, 1, '#ffae54');
    if (bite) rect(ctx, x + i, top + 4 + bite, 1, 5 - bite, '#c93253');
  }
  for (let row = 0; row <= height; row++) {
    const half = Math.round(1 + (row / height) ** 1.55 * r);
    const seam = row % 5 === 4 ? 1 : 0;
    rect(ctx, x - half - 1, peak + row, 2 * half + 3, 1, TILE[0]);
    rect(ctx, x - half, peak + row, 2 * half + 1, 1, TILE[2 - seam]);
    rect(ctx, x - Math.floor(half * 0.22), peak + row, half + 1, 1, TILE[3 - seam]);
    rect(ctx, x + Math.floor(half * 0.3), peak + row, Math.ceil(half * 0.45), 1, TILE[4 - seam]);
    rect(ctx, x + half, peak + row, 1, 1, TILE[5]);
  }
  rect(ctx, x - r - 2, y + 1, r * 2 + 5, 3, TILE[0]);
  rect(ctx, x - r - 1, y + 1, r * 2 + 3, 1, GOLD);
  rect(ctx, x - 1, peak - 3, 3, 5, GOLD);
  rect(ctx, x - 2, peak - 2, 5, 3, GOLD);
  rect(ctx, x, peak - 2, 2, 2, '#fffbc5');
}

const TURRET_OFFSET = 107;
const WINDOWS = [54, 21];
const ARENA_TREE = zoneX('arena') - 252;
const LAKE_TREE = zoneX('wilds') - 132;

/** Only the windows and windblown petals change after the scenery is built. */
export function paintGarden(ctx: Ctx, left: number, g: number, time: number, night: number) {
  for (const tree of [ARENA_TREE, LAKE_TREE]) {
    const cx = tree - left;
    if (cx < -80 || cx > ctx.canvas.width + 80) continue;
    for (let i = 0; i < 9; i++) {
      const t = (hash(i, tree) + time * (0.1 + hash(i, 1) * 0.09)) % 1;
      const x = cx + (hash(i, 4) - 0.5) * 62 + 24 * t + Math.sin(i + t * 11) * 6;
      const y = g - 59 + t * 58;
      ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 8) * (1 - night * 0.38);
      rect(ctx, x, y, 2, 1, '#fff8e8');
      rect(ctx, x + Math.round(Math.cos(t * 19)), y + 1, 2, 1, '#ff99b3');
    }
  }
  ctx.globalAlpha = night;
  if (night > 0) for (const side of [-1, 1]) {
    const x = zoneX('arena') + TURRET_OFFSET * side - left;
    if (x < -24 || x > ctx.canvas.width + 24) continue;
    for (const offset of WINDOWS) {
      const y = g - offset;
      const glow = ctx.createRadialGradient(x, y - 7, 1, x, y - 7, 20);
      glow.addColorStop(0, '#ffbd4a9f');
      glow.addColorStop(1, '#ff7e4200');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 20, y - 27, 40, 40);
      arch(ctx, x - 4, y - 14, 8, 13, '#ff9b32');
      rect(ctx, x - 3, y - 11, 6, 10, '#fff09e');
      rect(ctx, x, y - 14, 1, 13, '#9b5045');
      rect(ctx, x - 4, y - 8, 8, 1, '#9b5045');
    }
  }
  ctx.globalAlpha = 1;
}

function turret(ctx: Ctx, x: number, g: number) {
  bricks(ctx, x - 12, g - 85, 25, 85, IVORY);
  rect(ctx, x - 12, g - 85, 4, 85, '#783c6155');
  rect(ctx, x + 10, g - 85, 2, 85, IVORY[4]);
  for (const offset of WINDOWS) {
    arch(ctx, x - 4, g - offset - 14, 8, 13, TILE[0], IVORY[4]);
    rect(ctx, x - 3, g - offset - 10, 6, 9, TILE[2]);
    rect(ctx, x - 3, g - offset - 8, 6, 7, TILE[4]);
    rect(ctx, x, g - offset - 13, 1, 12, IVORY[4]);
    rect(ctx, x - 4, g - offset - 8, 8, 1, IVORY[4]);
    rect(ctx, x - 7, g - offset - 1, 15, 2, IVORY[4]);
    rect(ctx, x - 7, g - offset + 1, 15, 2, IVORY[0]);
  }
  rect(ctx, x - 14, g - 78, 29, 4, IVORY[1]);
  rect(ctx, x - 14, g - 78, 29, 2, IVORY[4]);
  spire(ctx, x, g - 86, 17);
  vine(ctx, x + 8, g - 77, 18);
  vine(ctx, x + 11, g - 77, 9);
}

// Projecting caps cast a narrow shadow across the wall below.
function parapet(ctx: Ctx, x: number, y: number, width: number) {
  battlements(ctx, x, y, width, IVORY);
  rect(ctx, x - 1, y, width + 2, 1, '#ffdf9f');
  rect(ctx, x - 1, y + 1, width + 2, 2, IVORY[2]);
  rect(ctx, x, y + 3, width, 2, '#43253c99');
  for (let offset = 0; offset < width - 5; offset += 10) {
    rect(ctx, x + offset, y + 5, 5, 2, '#43253c58');
    rect(ctx, x + offset + 5, y - 5, 1, 5, IVORY[4]);
  }
}

function arena(ctx: Ctx, g: number) {
  const x = zoneX('arena');
  orchardTree(ctx, ARENA_TREE, g, 86, 19, 'spring');
  orchardTree(ctx, x + 236, g, 94, 25, 'summer');
  paving(ctx, x - 174, x + 174, g, IVORY);
  bricks(ctx, x - 156, g - 42, 312, 42, IVORY);
  parapet(ctx, x - 156, g - 42, 312);
  bricks(ctx, x - 104, g - 78, 208, 78, IVORY);
  parapet(ctx, x - 104, g - 78, 208);
  for (let i = -4; i <= 4; i++) if (i) arch(ctx, x + i * 22 - 5, g - 68, 11, 17, VOID, IVORY[4]);
  rect(ctx, x - 104, g - 51, 208, 2, IVORY[3]);
  rect(ctx, x - 104, g - 49, 208, 3, '#41233685');
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) arch(ctx, x + side * (124 + i * 18) - 5, g - 30, 11, 20, VOID, IVORY[4]);
    const tower = x + side * 34 - 9;
    for (let depth = 0; depth < 78; depth++) {
      const shade = Math.min(18, Math.floor(depth / 2));
      rect(ctx, tower - shade, g - 78 + depth, shade, 1, '#35194066');
    }
    bricks(ctx, tower, g - 100, 18, 100, IVORY);
    rect(ctx, tower, g - 100, 4, 100, '#38173556');
    rect(ctx, tower + 16, g - 100, 2, 100, '#ffdb9199');
    parapet(ctx, tower, g - 100, 18);
    spire(ctx, tower + 9, g - 106, 12);
    banner(ctx, x + side * 34 - 6, g - 88, 26);
    banner(ctx, x + side * 88 - 6, g - 46, 22);
    turret(ctx, x + side * TURRET_OFFSET, g);
    for (const offset of [48, 52, 56, 91, 95, 148, 151]) {
      const length = 5 + Math.round(hash(offset, side) * 13);
      vine(ctx, x + side * offset, g - (offset < 100 ? 77 : 41), length);
    }
    for (let i = 0; i < 8; i++) shrub(ctx, x + side * (145 + i * 12), g, 8 + i % 4);
  }
  bricks(ctx, x - 25, g - 88, 50, 88, IVORY);
  parapet(ctx, x - 25, g - 88, 50);
  arch(ctx, x - 20, g - 51, 40, 51, IVORY[1], IVORY[3]);
  arch(ctx, x - 17, g - 48, 34, 48, VOID, IVORY[4]);
  rect(ctx, x - 3, g - 53, 6, 6, IVORY[3]);
  rect(ctx, x - 2, g - 53, 5, 1, IVORY[4]);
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
  orchardTree(ctx, LAKE_TREE, g + 1, 98, 3, 'spring');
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
  for (const paint of [arena, wilds, forge, village, frontier, camp]) paint(ctx, ground);
  for (const scene of SCENES) scene.paintLandmark(ctx, ground);
  // Bake cool ambient shadow into the foot of the buildings and terrain.
  const shade = ctx.createLinearGradient(0, ground - 72, 0, ground + 14);
  shade.addColorStop(0, '#26193900');
  shade.addColorStop(0.8, '#29174655');
  shade.addColorStop(0.84, '#29174666');
  shade.addColorStop(0.85, '#1b133700');
  shade.addColorStop(1, '#1b13374a');
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = shade;
  ctx.fillRect(0, ground - 72, WORLD_WIDTH, height - ground + 72);
  ctx.globalCompositeOperation = 'source-over';
}

/** Lamps light up one after another while the reader scrolls through a section. */
export function buildLamps(g: number): Lamp[] {
  const lamps: Lamp[] = SCENES.flatMap((scene) => scene.lamps(g));
  const add = (zone: ZoneId, dx: number, y: number, w: number, h: number, at: number, color = WINDOW) =>
    lamps.push({ zone, x: zoneX(zone) + dx, y, w, h, color, at });

  add('forge', 14, g - 24, 24, 24, 0, '#ff8a2a');
  [[-98, 48], [-22, 60], [62, 44]].forEach(([dx, h], i) => {
    add('village', dx - 18, g - h + 6, 8, 9, 0.05 + i * 0.1);
    add('village', dx + 10, g - h + 6, 8, 9, 0.1 + i * 0.1);
  });
  return lamps;
}
