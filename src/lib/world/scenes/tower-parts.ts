import { bayer, Ctx, hash, Ramp, rect } from '../draw';

/** Colours and static pieces of the signal station. */
export const STEEL: Ramp = ['#1b2338', '#2d3a54', '#47587a', '#7389ab', '#b4c8de', '#eaf4ff'];
/** The same steel seen through the air, for things far away. */
export const FAR: Ramp = ['#263654', '#34486b', '#476088', '#6480a8', '#8fabcc'];
export const GLASS: Ramp = ['#0a1322', '#10243a', '#1a3d5a', '#3a7596'];
export const CYAN = '#6fe6ff';
export const BEACON = '#ff5a4a';

const pick = (ramp: Ramp, step: number) => ramp[Math.max(0, Math.min(ramp.length - 1, step))];

/** One row of rounded steel: a bright left edge falling into dithered shade. */
function steelRow(ctx: Ctx, cx: number, y: number, half: number, lift = 0) {
  for (let dx = -half; dx < half; dx++) {
    const u = (dx + half + 0.5) / (half * 2);
    const light = u < 0.28 ? 3.1 + u * 2.4 : 3.8 - (u - 0.28) * 4.2;
    rect(ctx, cx + dx, y, 1, 1, pick(STEEL, Math.floor(light + lift + bayer(cx + dx, y) - 0.5)));
  }
  rect(ctx, cx - half, y, 1, 1, STEEL[2]);
  rect(ctx, cx + half - 1, y, 1, 1, STEEL[0]);
}

/** A steel body that follows a half-width profile, with a panel seam every few rows. */
export function hull(ctx: Ctx, cx: number, top: number, bottom: number, half: (row: number) => number, seam = 0) {
  for (let y = top; y < bottom; y++) {
    const row = y - top;
    const s = Math.round(half(row));
    const joint = seam > 0 && row % seam === seam - 1;
    steelRow(ctx, cx, y, s, joint ? -1.4 : seam > 0 && row % seam === 0 ? 0.8 : 0);
  }
}

/** Dark glass with a slanted glint. */
export function glass(ctx: Ctx, x: number, y: number, w: number, h: number) {
  rect(ctx, x, y, w, h, GLASS[1]);
  rect(ctx, x, y, w, 1, GLASS[0]);
  for (let i = 0; i < w; i++)
    for (let j = 1; j < h; j++) if ((i + j) % 17 < 3 || (i + j) % 17 === 5) rect(ctx, x + i, y + j, 1, 1, GLASS[2]);
}

/** A lattice mast: two legs, zigzag bracing and lit rungs. */
export function lattice(ctx: Ctx, cx: number, bottom: number, h: number, base: number, top: number, ramp: Ramp, step = 7) {
  const half = (i: number) => Math.round(base + (top - base) * (i / h));
  for (let i = 0; i < h; i++) {
    const s = half(i);
    const y = bottom - 1 - i;
    const t = (i % step) / step;
    const brace = Math.round((Math.floor(i / step) % 2 ? 1 - t * 2 : t * 2 - 1) * s);
    rect(ctx, cx + brace, y, 1, 1, ramp[1]);
    if (i % step === 0) rect(ctx, cx - s, y, s * 2 + 1, 1, ramp[2]);
    rect(ctx, cx - s, y, 1, 1, ramp[ramp.length - 1]);
    rect(ctx, cx + s, y, 1, 1, ramp[1]);
  }
}

/** A thin whip antenna with a loading coil near its foot. */
export function whip(ctx: Ctx, x: number, bottom: number, h: number) {
  rect(ctx, x, bottom - h, 1, h, STEEL[4]);
  rect(ctx, x - 1, bottom - 4, 3, 4, STEEL[2]);
  rect(ctx, x - 1, bottom - 4, 1, 4, STEEL[4]);
  for (let i = 0; i < 3; i++) rect(ctx, x - 1, bottom - 8 - i * 2, 3, 1, STEEL[3]);
}

/** Boom with ever shorter crossbars. dir is the way it points, taper how fast they shrink. */
export function beamAntenna(ctx: Ctx, x: number, y: number, length: number, dir: 1 | -1, longest: number, shortest: number, gap: number) {
  rect(ctx, dir > 0 ? x : x - length, y, length + 1, 1, STEEL[3]);
  for (let i = 0; i <= length; i += gap) {
    const s = Math.round(longest + (shortest - longest) * (i / length));
    rect(ctx, x + dir * i, y - s, 1, s * 2 + 1, STEEL[4]);
    rect(ctx, x + dir * i, y + 1, 1, s, STEEL[3]);
  }
}

/** Direction finder: a ring of upright dipoles around a mast. */
export function directionFinder(ctx: Ctx, cx: number, bottom: number, h: number) {
  const y = bottom - h;
  rect(ctx, cx - 1, y, 3, h, STEEL[2]);
  rect(ctx, cx - 1, y, 1, h, STEEL[4]);
  rect(ctx, cx + 1, y, 1, h, STEEL[1]);
  for (let i = 12; i < h; i += 14) rect(ctx, cx - 2, y + i, 5, 2, STEEL[3]);
  const parts = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + 0.39;
    return { x: Math.round(Math.cos(angle) * 15), y: Math.round(Math.sin(angle) * 4), front: Math.sin(angle) > 0 };
  }).sort((a, b) => a.y - b.y);
  for (const part of parts) {
    const ramp = part.front ? [STEEL[3], STEEL[5], STEEL[4]] : [STEEL[1], STEEL[3], STEEL[2]];
    const steps = Math.abs(part.x);
    for (let i = 0; i < steps; i++) rect(ctx, cx + Math.sign(part.x) * i, y + Math.round((part.y * i) / steps), 1, 1, ramp[0]);
    rect(ctx, cx + part.x, y + part.y - 7, 1, 14, ramp[1]);
    rect(ctx, cx + part.x + 1, y + part.y - 7, 1, 14, ramp[2]);
    rect(ctx, cx + part.x, y + part.y - 1, 2, 2, STEEL[1]);
  }
  rect(ctx, cx - 2, y - 2, 5, 4, STEEL[3]);
  rect(ctx, cx - 2, y - 2, 5, 1, STEEL[5]);
}

/** A white dome on a steel drum, with panel lines like a golf ball. */
export function radome(ctx: Ctx, cx: number, bottom: number, drum: number, r: number) {
  hull(ctx, cx, bottom - drum, bottom, () => r - 3, 9);
  const shell: Ramp = ['#5d6f92', '#8fa3c2', '#bccbe0', '#e2ebf6', '#ffffff'];
  const cy = bottom - drum - r + 5;
  for (let y = -r; y < r - 4; y++) {
    const s = Math.round(Math.sqrt(r * r - (y + 0.5) ** 2));
    for (let x = -s; x < s; x++) {
      const light = 0.66 - (x * 0.5 + y * 0.55) / r;
      let step = Math.min(4, Math.floor(light * 4 + bayer(cx + x, cy + y) * 0.9));
      // Meridians bend with the sphere.
      const across = Math.asin(Math.max(-1, Math.min(1, x / (s || 1))));
      if (Math.abs(((across * 2.2 + 9.35) % 1) - 0.5) < 0.07 || (y + r) % 7 === 5) step -= 1;
      rect(ctx, cx + x, cy + y, 1, 1, pick(shell, step));
    }
  }
  rect(ctx, cx - r + 1, bottom - drum, r * 2 - 2, 2, STEEL[4]);
  rect(ctx, cx - r + 1, bottom - drum + 2, r * 2 - 2, 1, STEEL[0]);
}

export const PANEL = { cols: 5, rows: 6, w: 23, h: 27 };

/** Where an element of the tilted flat panel sits, from the panel's top left. */
export const panelCell = (col: number, row: number) => ({ x: 3 + col * 4 + Math.round((row * 4) / 5), y: 3 + row * 4 });

/** A flat antenna array leaning back on a pedestal. */
export function panelArray(ctx: Ctx, x: number, y: number, ground: number) {
  const mid = x + 14;
  rect(ctx, mid - 2, y + 8, 5, ground - y - 8, STEEL[2]);
  rect(ctx, mid - 2, y + 8, 1, ground - y - 8, STEEL[4]);
  rect(ctx, mid - 8, ground - 4, 17, 4, STEEL[2]);
  rect(ctx, mid - 8, ground - 4, 17, 1, STEEL[4]);
  for (let row = 0; row < PANEL.h; row++) {
    const lean = Math.round(row / 5);
    const edge = row === 0 || row === PANEL.h - 1;
    rect(ctx, x + lean, y + row, PANEL.w + 3, 1, STEEL[1]);
    rect(ctx, x + lean, y + row, PANEL.w, 1, edge ? STEEL[4] : GLASS[1]);
    rect(ctx, x + lean, y + row, 1, 1, STEEL[4]);
    rect(ctx, x + lean + PANEL.w - 1, y + row, 1, 1, STEEL[3]);
  }
  for (let row = 0; row < PANEL.rows; row++)
    for (let col = 0; col < PANEL.cols; col++) {
      const cell = panelCell(col, row);
      rect(ctx, x + cell.x, y + cell.y, 2, 2, GLASS[3]);
    }
}

/** A far block of the facility with a lit left edge and a flat roof. */
export function farBlock(ctx: Ctx, x: number, ground: number, w: number, h: number, seed: number) {
  const y = ground - h;
  rect(ctx, x, y, w, h, FAR[1]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++) if (bayer(x + i, y + j) > 0.25 + i / w) rect(ctx, x + i, y + j, 1, 1, FAR[2]);
  rect(ctx, x, y, 1, h, FAR[3]);
  rect(ctx, x, y, w, 1, FAR[4]);
  rect(ctx, x, y + 3, w, 1, FAR[0]);
  if (hash(seed, 1, 41) > 0.4) {
    rect(ctx, x + 3, y - 4, 6, 4, FAR[2]);
    rect(ctx, x + 3, y - 4, 6, 1, FAR[4]);
  }
  for (const w0 of farWindows(x, ground, w, h, seed)) rect(ctx, w0.x, w0.y, 2, 1, FAR[0]);
}

/** Window slots of a far block; the same list is lit live at night. */
export function farWindows(x: number, ground: number, w: number, h: number, seed: number) {
  const slots: { x: number; y: number; lit: boolean }[] = [];
  for (let j = 7; j < h - 5; j += 5)
    for (let i = 4; i < w - 4; i += 4) if (hash(i, j, seed) > 0.35) slots.push({ x: x + i, y: ground - h + j, lit: hash(i, j, seed + 9) > 0.55 });
  return slots;
}

/** A listening dish on a pedestal, facing up and to the left. */
export function farDish(ctx: Ctx, cx: number, ground: number, h: number, r: number) {
  const cy = ground - h;
  for (let i = 0; i < h; i++) rect(ctx, cx - 1 - Math.round((i / h) * 3), cy + i, 3 + Math.round((i / h) * 6), 1, i % 5 === 4 ? FAR[0] : FAR[2]);
  for (let v = -r; v <= r; v++) {
    // v runs along the rim, which leans; the bowl bulges away from it.
    const depth = Math.round((1 - (v / r) ** 2) * r * 0.55);
    const rx = Math.round(cx - 2 + v * 0.62);
    const ry = Math.round(cy - 2 - v * 0.78);
    for (let d = 0; d <= depth; d++) rect(ctx, rx + d, ry + Math.round(d * 0.6), 2, 1, d < 2 ? FAR[4] : d > depth * 0.6 ? FAR[1] : FAR[3]);
  }
  for (let i = 0; i < r * 0.8; i++) rect(ctx, cx - 2 - i, cy - 2 - Math.round(i * 0.7), 1, 1, FAR[4]);
}
