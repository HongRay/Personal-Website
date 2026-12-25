import { rasterText } from '@/lib/pixelfx/core/font.js';
import { createSurface, Ctx, hash, rect } from '../draw';
import { cheer, ease, keep, line, sprite } from './academy-sprites';
import { WOOD } from './kit';
import type { SceneFrame } from './scene';

/** The open classroom in the right wing, relative to the zone centre and the ground line. */
export const ROOM = { dx: 23, dy: -52, w: 62, h: 48 };
/** Sash windows of the left wing: centres, and the opening they share. */
export const SASHES = [-77, -56, -35];
export const SASH = { dy: -47, w: 12, h: 18 };

const BOARD = { x: 17, y: 5, w: 42, h: 21 };

const FRONT = [
  '..hhhhh..', '.hhhhhhh.', '.hhhsshh.', '.hsssssh.', '.skssskS.', '.sssssSS.', '..smmmS..', '...sSS...',
  '.ccccccC.', 'cccwwccCC', 'cccccccCC', 'cccccccCC',
];
const BACK = [
  '..hhhhh..', '.hhhhhhh.', '.hhhhhhH.', '.hhhhhhH.', '.shhhhHs.', '..hhhHH..', '...sSS...', '...sSS...',
  '.ccccccC.', 'ccccccCCC', 'ccccccCCC', 'ccccccCCC',
];
const BUNCHES = ['.........', '.........', '.........', 'h.......h', 'hh.....hh', 'hh.....hh', 'h.......h'];
const TEACHER = [
  '..hhhhh..', '.hhhhhhh.', '.hhhssss.', '.hhsskssk', '.hhssssss', '.hhssmmS.', '.hh.sSS..', '..jjwwjj.',
  '.jjjjwjjj', '.jjjjwjjj', '.jjjjwjjj', '.jJjjwjjj', '.jJjjjjJ.', '.jJjjjjJ.', '.sSjjjjJ.', '..kkkkkk.',
  '..kkkkkK.', '..kkkkkK.', '.kkkkkkK.', '.kkkkkkKK', '...s..s..', '...s..s..', '...s..s..', '..bb.bb..',
];

interface Look { hair: string; hairShade: string; skin: string; skinShade: string; top: string; topShade: string; bunches?: boolean }
const LOOKS: Look[] = [
  { hair: '#2b1b1c', hairShade: '#1a1015', skin: '#f2bd8c', skinShade: '#cf8f63', top: '#e85d4a', topShade: '#a93a34', bunches: true },
  { hair: '#5a3320', hairShade: '#3a1f16', skin: '#ffd3a6', skinShade: '#dba072', top: '#3f86e0', topShade: '#2759a8' },
  { hair: '#1d1a26', hairShade: '#110f18', skin: '#a8683f', skinShade: '#7d4729', top: '#f2b632', topShade: '#b67b1c' },
  { hair: '#8a4a22', hairShade: '#5e2f16', skin: '#f6c79a', skinShade: '#d09468', top: '#3fae78', topShade: '#27764f', bunches: true },
];

const picture = (rows: readonly string[], look: Look, facing: string) =>
  keep(`${facing}${look.top}`, () => {
    const colors = {
      h: look.hair, H: look.hairShade, s: look.skin, S: look.skinShade, c: look.top, C: look.topShade,
      k: '#23182a', m: '#a83b3b', w: '#ffffff',
    };
    const canvas = sprite(rows, colors);
    if (look.bunches) canvas.getContext('2d')!.drawImage(sprite(BUNCHES, colors), 0, 0);
    return canvas;
  });

/** A raised arm. Lean moves the hand sideways. */
function arm(ctx: Ctx, x: number, y: number, reach: number, lean: number, look: Look) {
  for (let i = 0; i < reach; i++)
    rect(ctx, x + Math.round((lean * i) / reach), y - i, 2, 1, i < reach * 0.45 ? look.top : look.skin);
  rect(ctx, x + lean - (lean < 0 ? 1 : 0), y - reach - 1, 3, 2, look.skin);
}

/** Head and shoulders showing above a sill or desk, cut off at its edge. */
function bust(ctx: Ctx, image: HTMLCanvasElement, x: number, sill: number, shown: number) {
  const rows = Math.min(image.height, Math.round(shown));
  if (rows > 0) ctx.drawImage(image, 0, 0, image.width, rows, x, sill - rows, image.width, rows);
}

type Dot = [number, number, string];

/** Each lesson is a list of chalk marks in the order they are written. */
type Write = (text: string, font: 'mini' | 'big', x: number, y: number, color: string) => void;
type Mark = (x: number, y: number, color: string) => void;
const LESSONS: ((text: Write, dot: Mark) => void)[] = [
  (text, dot) => {
    text('1+2=3', 'mini', 3, 3, '#f4f4e8');
    text('4x2=8', 'mini', 3, 11, '#ffe08a');
    for (let i = 0; i <= 12; i++) dot(27, 3 + i, '#9fe0ff');
    for (let i = 1; i <= 12; i++) dot(27 + i, 15, '#9fe0ff');
    for (let i = 11; i > 0; i--) dot(27 + i, 3 + i, '#9fe0ff');
    dot(29, 13, '#ff9fb0'); dot(30, 13, '#ff9fb0'); dot(30, 14, '#ff9fb0');
  },
  (text, dot) => {
    text('ABC', 'big', 3, 2, '#f4f4e8');
    text('D E F', 'mini', 3, 12, '#ffb3c0');
    // A sun with rays.
    for (let i = 0; i < 20; i++) dot(Math.round(32 + Math.cos(i * 0.314) * 4), Math.round(9 + Math.sin(i * 0.314) * 4), '#ffe08a');
    for (let i = 0; i < 8; i++) for (const r of [6, 7]) dot(Math.round(32 + Math.cos(i * 0.785) * r), Math.round(9 + Math.sin(i * 0.785) * r), '#ffe08a');
  },
  (text, dot) => {
    text('5-3=2', 'mini', 3, 3, '#f4f4e8');
    // A bar chart, climbing.
    for (let i = 0; i < 14; i++) dot(25, 2 + i, '#f4f4e8');
    for (let i = 1; i < 14; i++) dot(25 + i, 15, '#f4f4e8');
    [4, 7, 11].forEach((h, bar) => {
      for (let i = 0; i < h; i++) for (let w = 0; w < 3; w++) dot(27 + bar * 4 + w, 14 - i, ['#9fe0ff', '#ffb3c0', '#ffe08a'][bar]);
    });
    text('9/3=3', 'mini', 3, 11, '#9ff0b8');
  },
];
const LESSON_TIME = 13;
let lessons: Dot[][] | undefined;

function lessonDots() {
  return (lessons ??= LESSONS.map((lesson) => {
    const dots: Dot[] = [];
    // Written by hand: letter by letter, not row by row.
    lesson((text, font, x, y, color) => {
      const marks: Dot[] = [];
      rasterText(text, font, (px: number, py: number) => marks.push([x + px, y + py, color]));
      dots.push(...marks.sort((a, b) => a[0] - b[0] || a[1] - b[1]));
    }, (x, y, color) => dots.push([x, y, color]));
    return dots;
  }));
}

/** Walls, board and furniture, painted once. */
function emptyRoom() {
  const { w, h } = ROOM;
  const [canvas, ctx] = createSurface(w, h);
  rect(ctx, 0, 0, w, h, '#f3dca4');
  rect(ctx, 0, 0, w, 2, '#c99a5c');
  for (let x = 0; x < w; x += 6) rect(ctx, x, 2, 1, 24, '#ead096');
  rect(ctx, 0, 27, w, 14, '#7f4a35');
  rect(ctx, 0, 27, w, 1, '#b97a4e');
  for (let x = 4; x < w; x += 7) rect(ctx, x, 28, 1, 13, '#6a3a2c');
  rect(ctx, 0, 41, w, 7, '#8a5932');
  rect(ctx, 0, 41, w, 1, '#643e23');
  // Alphabet cards along the top of the wall.
  for (let i = 0; i < 4; i++) rect(ctx, 2 + i * 3, 4 + (i % 2), 2, 3, ['#e85d4a', '#3f86e0', '#f2b632', '#3fae78'][i]);
  rect(ctx, BOARD.x - 2, BOARD.y - 2, BOARD.w + 4, BOARD.h + 4, WOOD[2]);
  rect(ctx, BOARD.x - 2, BOARD.y - 2, BOARD.w + 4, 1, WOOD[4]);
  rect(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, '#1f5443');
  rect(ctx, BOARD.x, BOARD.y, BOARD.w, 1, '#143a30');
  for (let i = 0; i < 26; i++) rect(ctx, BOARD.x + hash(i, 1, 90) * 38, BOARD.y + 1 + hash(i, 2, 90) * 19, 3, 1, '#255f4d');
  rect(ctx, BOARD.x, BOARD.y + BOARD.h + 1, BOARD.w, 1, WOOD[4]);
  return canvas;
}

const PUPILS = [16, 28, 40, 52];

/** The lesson in progress: teacher, blackboard and four keen pupils. */
export function classroom({ ctx, x, g, time, night, swing, reducedMotion, glow }: SceneFrame) {
  const left = x + ROOM.dx;
  const top = g + ROOM.dy;
  ctx.drawImage(keep('room', emptyRoom), left, top);

  const turn = Math.floor(time / LESSON_TIME) % LESSONS.length;
  const into = reducedMotion ? 6 : time % LESSON_TIME;
  const dots = lessonDots()[turn];
  const written = Math.floor(dots.length * Math.min(1, into / 5));
  const wiped = ease(into, LESSON_TIME - 1, LESSON_TIME - 0.1) * BOARD.w;
  const bx = left + BOARD.x;
  const by = top + BOARD.y;
  if (written < dots.length) for (let i = 0; i < written; i++) rect(ctx, bx + dots[i][0], by + dots[i][1] + 1, 1, 1, dots[i][2]);
  else {
    const chalk = keep(`lesson${turn}`, () => {
      const [canvas, c] = createSurface(BOARD.w, BOARD.h);
      for (const [dx, dy, color] of dots) rect(c, dx, dy + 1, 1, 1, color);
      return canvas;
    });
    const gone = Math.floor(wiped);
    if (gone < BOARD.w) ctx.drawImage(chalk, gone, 0, BOARD.w - gone, BOARD.h, bx + gone, by, BOARD.w - gone, BOARD.h);
  }
  if (wiped > 0 && wiped < BOARD.w - 3) rect(ctx, bx + wiped, by + 5, 3, 9, '#e6d2a4');

  // The teacher follows the lesson with a pointer.
  const joy = cheer(swing.bell);
  const nod = !reducedMotion && Math.sin(time * 2.1) > 0.6 ? 1 : 0;
  const teacher = keep('teacher', () => sprite(TEACHER, {
    h: '#3a2230', s: '#f2bd8c', S: '#cf8f63', k: '#2c3462', K: '#1d2348', m: '#b8433f', w: '#ffffff', j: '#8a4fa8', J: '#62347c', b: '#23182a',
  }));
  ctx.drawImage(teacher, left + 3, top + 17 + nod);
  const point = dots[Math.max(0, written - 1)];
  const tipX = bx + 1;
  const tipY = by + (into < 5 ? 4 + point[1] * 0.6 : 8 + Math.round(Math.sin(time * 1.3) * 3));
  line(ctx, left + 10, top + 27 + nod, left + 13, top + 24 + nod - joy * 4, '#8a4fa8');
  rect(ctx, left + 13, top + 23 + nod - joy * 4, 2, 2, '#f2bd8c');
  line(ctx, left + 14, top + 23 + nod - joy * 4, tipX, tipY - joy * 3, '#fff3cf');

  PUPILS.forEach((dx, i) => {
    const look = LOOKS[i];
    const hop = joy * (5 + Math.round(Math.abs(Math.sin(time * 9 + i * 1.3)) * 2));
    const bob = !reducedMotion && Math.sin(time * 1.6 + i * 2) > 0.8 ? 1 : 0;
    const sill = top + 42;
    const shown = 11 + bob + hop;
    const px = left + dx - 1;
    if (joy > 0.35) {
      // Everyone turns round and waves.
      const sway = Math.round(Math.sin(time * 13 + i) * 2);
      arm(ctx, px, sill - shown + 9, 8, sway - 1, look);
      arm(ctx, px + 7, sill - shown + 9, 8, sway + 1, look);
      bust(ctx, picture(FRONT, look, 'front'), px, sill, shown);
    } else {
      // Hands go up in turn, one or two at a time.
      const slot = Math.floor(time / 2.6 + i * 0.37);
      const phase = (time / 2.6 + i * 0.37) % 1;
      const keen = reducedMotion ? (i % 2 ? 1 : 0) : hash(slot, i, 91) > 0.45 ? ease(phase, 0, 0.12) * ease(1 - phase, 0, 0.12) : 0;
      if (keen > 0.1) arm(ctx, px + 7, sill - shown + 9, Math.round(keen * 11), !reducedMotion && Math.sin(time * 10 + i) > 0 ? 1 : 0, look);
      bust(ctx, picture(BACK, look, 'back'), px, sill, shown);
    }
    rect(ctx, px - 1, sill, 11, 1, '#e6ad69');
    rect(ctx, px - 1, sill + 1, 11, 2, '#a86a38');
    rect(ctx, px, sill + 3, 1, 3, '#432817');
    rect(ctx, px + 8, sill + 3, 1, 3, '#432817');
  });
  // An apple for the teacher, on the first desk.
  rect(ctx, left + 5, top + 43, 8, 1, '#e6ad69');
  rect(ctx, left + 5, top + 44, 8, 4, '#a86a38');
  rect(ctx, left + 7, top + 40, 4, 3, '#e0403a');
  rect(ctx, left + 7, top + 40, 1, 1, '#ff9a86');
  rect(ctx, left + 9, top + 39, 1, 1, '#3f7a35');
  if (night > 0.05) glow(left + ROOM.w / 2, top + 22, 44, '#ffc86a', 0.14 * night);
}

/** Pupils in the left wing: one is reading, the rest pop up when the bell goes. */
export function windowPupils({ ctx, x, g, time, swing, reducedMotion }: SceneFrame) {
  const joy = cheer(swing.bell);
  const sill = g + SASH.dy + SASH.h;
  // A row of books on one sill, a potted plant on another.
  ['#b8433f', '#2f61b4', '#3b8a62', '#d8942a', '#7a4d9c'].forEach((color, i) =>
    rect(ctx, x + SASHES[0] - 5 + i * 2, sill - 7 + (i * 5) % 3, 2, 7 - (i * 5) % 3, color));
  const plant = x + SASHES[2];
  rect(ctx, plant - 2, sill - 4, 5, 4, '#b5553a');
  rect(ctx, plant - 3, sill - 5, 7, 1, '#dc8456');
  for (const [dx, dy] of [[-4, -8], [-1, -10], [2, -8]]) rect(ctx, plant + dx, sill + dy, 3, 3, '#3d8346');
  rect(ctx, plant, sill - 8, 1, 3, '#24603c');
  SASHES.forEach((dx, i) => {
    const look = LOOKS[[1, 3, 2][i]];
    const px = x + dx - 5;
    const idle = i === 1 ? 9 + (!reducedMotion && Math.sin(time * 1.1) > 0.7 ? 1 : 0) : 0;
    const shown = Math.round(idle + (12 - idle) * joy);
    if (shown <= 0) return;
    if (joy > 0.35) arm(ctx, px + 8, sill - shown + 10, 8, Math.round(Math.sin(time * 12 + i * 2) * 2), look);
    bust(ctx, picture(FRONT, look, 'front'), px, sill, shown);
    if (i === 1 && joy < 0.35) {
      rect(ctx, px, sill - 3, 9, 3, '#c8443c');
      rect(ctx, px + 4, sill - 3, 1, 3, '#ffd9b0');
    }
  });
}
