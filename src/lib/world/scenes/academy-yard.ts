import { ball, createSurface, Ctx, hash, Ramp, rect } from '../draw';
import { keep, line, sprite, write } from './academy-sprites';
import { GOLD, WOOD } from './kit';
import type { SceneFrame } from './scene';

/** The book stack beside the school, and the noticeboard on its other side. */
export const BOOKS = { dx: -106, top: -43 };
const NOTICE = { dx: 92, dy: -52, w: 39, h: 36 };

const PAGES: Ramp = ['#b59a72', '#d9c39a', '#f3e6c4', '#fffaea'];

/** A closed book lying flat, spine to the left. */
function flatBook(ctx: Ctx, x: number, y: number, w: number, h: number, [dark, base, light]: Ramp) {
  rect(ctx, x + 1, y, w - 1, h, base);
  rect(ctx, x, y + 1, 1, h - 2, light);
  rect(ctx, x + 1, y, w - 1, 1, light);
  rect(ctx, x + 1, y + h - 1, w - 1, 1, dark);
  rect(ctx, x + 6, y + 2, w - 7, h - 4, PAGES[2]);
  for (let row = y + 3; row < y + h - 2; row += 2) rect(ctx, x + 7, row, w - 8, 1, PAGES[1]);
  rect(ctx, x + 6, y + 2, w - 7, 1, PAGES[0]);
  rect(ctx, x + 2, y + 2, 2, h - 4, GOLD);
}

const PENCILS: Ramp[] = [
  ['#8f3130', '#d1504a', '#f08a74'], ['#a8741c', '#e8ac35', '#ffd873'], ['#2f7350', '#4aa673', '#86d39a'],
  ['#2c4f96', '#4c7dcb', '#8db6ef'], ['#63407e', '#9363b3', '#c398da'],
];

/** A garden fence of coloured pencils. */
function pencilFence(ctx: Ctx, from: number, to: number, g: number) {
  rect(ctx, from, g - 12, to - from, 2, WOOD[3]);
  rect(ctx, from, g - 5, to - from, 2, WOOD[2]);
  for (let x = from + 2, i = 0; x + 5 <= to; x += 8, i++) {
    const [dark, base, light] = PENCILS[i % PENCILS.length];
    const h = 15 + (i % 2) * 2;
    rect(ctx, x, g - h, 5, h, base);
    rect(ctx, x, g - h, 1, h, light);
    rect(ctx, x + 4, g - h, 1, h, dark);
    rect(ctx, x, g - h - 1, 5, 1, '#f0cd96');
    rect(ctx, x + 1, g - h - 3, 3, 2, '#e0b478');
    rect(ctx, x + 2, g - h - 5, 1, 2, dark);
  }
}

/** An oversized pencil leaning on the stack. */
function bigPencil(ctx: Ctx, x: number, g: number) {
  for (let i = 0; i < 50; i++) {
    const cx = x + Math.round(i * 0.26);
    const y = g - 1 - i;
    if (i < 8) {
      const s = Math.round((i / 8) * 3);
      rect(ctx, cx - s, y, s * 2 + 1, 1, i < 3 ? '#2a2440' : '#ecc793');
      if (i > 2) rect(ctx, cx + s - 1, y, 2, 1, '#c4935a');
      continue;
    }
    const [dark, base, light] = i > 45 ? ['#b8506a', '#e87f95', '#ffb3c0'] : i > 41 ? ['#7c86a0', '#b7c0d4', '#eef2fa'] : ['#b8741a', '#f2b632', '#ffe07a'];
    rect(ctx, cx - 3, y, 7, 1, base);
    rect(ctx, cx - 3, y, 2, 1, light);
    rect(ctx, cx + 2, y, 2, 1, dark);
  }
}

const SEA: Ramp = ['#173a6e', '#2358a0', '#3a80cc', '#6cb4ea', '#b8e2fb'];

function globe(ctx: Ctx, x: number, g: number) {
  flatBook(ctx, x - 17, g - 8, 34, 8, ['#27563f', '#3b8a62', '#77c594']);
  rect(ctx, x - 9, g - 11, 18, 3, WOOD[2]);
  rect(ctx, x - 9, g - 11, 18, 1, WOOD[4]);
  rect(ctx, x - 1, g - 17, 3, 6, '#a8741c');
  ball(ctx, x, g - 33, 14, SEA, 4);
  // Continents, simplified to a few chunky shapes.
  for (const [dx, dy, w, h] of [[-9, -8, 9, 3], [-8, -5, 7, 3], [-5, -2, 3, 3], [-4, 1, 5, 4], [-3, 5, 3, 4], [4, -9, 5, 3], [5, -6, 6, 5], [7, -1, 4, 4], [6, 6, 3, 2]]) {
    rect(ctx, x + dx, g - 33 + dy, w, h, dx < 3 ? '#74b65a' : '#4c8f4e');
    rect(ctx, x + dx, g - 33 + dy, w - 1, 1, dx < 3 ? '#a9d977' : '#68a85a');
  }
  for (let i = -16; i <= 16; i++) {
    const a = (i / 16) * 1.75 + 0.4;
    rect(ctx, x + Math.cos(a) * 16, g - 33 + Math.sin(a) * 16, 2, 2, i < 0 ? GOLD : '#a8741c');
  }
}

export function paintYard(ctx: Ctx, x: number, g: number) {
  pencilFence(ctx, x - 200, x - 128, g);
  pencilFence(ctx, x + 172, x + 200, g);

  const b = x + BOOKS.dx;
  flatBook(ctx, b - 19, g - 10, 36, 10, ['#7a2a30', '#b8433f', '#ea7d66']);
  flatBook(ctx, b - 16, g - 19, 32, 9, ['#1c3a78', '#2f61b4', '#6fa0e6']);
  flatBook(ctx, b - 18, g - 29, 33, 10, ['#27563f', '#3b8a62', '#77c594']);
  flatBook(ctx, b - 14, g - 37, 29, 8, ['#8f5a14', '#d8942a', '#ffd06a']);
  bigPencil(ctx, b - 32, g);

  // Noticeboard: posts, little roof, cork and a class register.
  const nx = x + NOTICE.dx;
  const ny = g + NOTICE.dy;
  for (const px of [nx + 2, nx + NOTICE.w - 5]) {
    rect(ctx, px, ny, 3, -NOTICE.dy, WOOD[2]);
    rect(ctx, px, ny, 1, -NOTICE.dy, WOOD[4]);
  }
  for (let i = 0; i < 5; i++) {
    rect(ctx, nx + 4 - i * 2, ny - 5 + i, NOTICE.w - 8 + i * 4, 1, i === 4 ? '#5a231f' : '#b5553a');
    rect(ctx, nx + 4 - i * 2, ny - 5 + i, 12, 1, i === 4 ? '#8a3a2b' : '#dc8456');
  }
  rect(ctx, nx, ny, NOTICE.w, NOTICE.h, WOOD[1]);
  rect(ctx, nx, ny, NOTICE.w - 1, NOTICE.h - 1, WOOD[3]);

  globe(ctx, x + 152, g);
}

const TICK = ['....t', '...tt', 't.tt.', 'ttt..', '.t...'];
const PUPIL_COLORS = ['#e85d4a', '#3f86e0', '#f2b632', '#3fae78'];

/** The register. Attendance ticks fill in one by one as the reader moves through the chapter. */
export function register({ ctx, x, g, progress }: SceneFrame) {
  const left = x + NOTICE.dx + 2;
  const top = g + NOTICE.dy + 2;
  ctx.drawImage(keep('register', () => {
    const canvas = sprite(Array(31).fill('p'.repeat(34)), { p: '#fff8e4' });
    const c = canvas.getContext('2d')!;
    rect(c, 0, 0, 34, 7, '#2f61b4');
    write(c, 'CLASS', 'mini', 8, 1, '#ffffff');
    for (let row = 0; row < 4; row++) {
      const y = 8 + row * 6;
      rect(c, 0, y + 5, 34, 1, '#d8c8a4');
      rect(c, 2, y, 3, 2, ['#2b1b1c', '#5a3320', '#1d1a26', '#8a4a22'][row]);
      rect(c, 2, y + 2, 3, 1, '#f2bd8c');
      rect(c, 1, y + 3, 5, 2, PUPIL_COLORS[row]);
    }
    for (let col = 0; col < 4; col++) rect(c, 7 + col * 7, 7, 1, 24, '#d8c8a4');
    return canvas;
  }), left, top);
  const tick = keep('tick', () => sprite(TICK, { t: '#1f9a58' }));
  const filled = Math.min(1, Math.max(0, (progress - 0.12) / 0.7)) * 16;
  for (let i = 0; i < 16; i++) {
    const drawn = Math.min(5, Math.ceil((filled - i) * 5));
    if (drawn <= 0) break;
    ctx.drawImage(tick, 0, 0, drawn, 5, left + 8 + (i % 4) * 7, top + 8 + (i >> 2) * 6, drawn, 5);
  }
}

/** The two resting halves of the open book. */
function lyingOpen() {
  const [canvas, ctx] = createSurface(37, 8);
  rect(ctx, 0, 7, 37, 1, '#7a2a30');
  rect(ctx, 0, 6, 37, 1, '#c8443c');
  for (let i = 17; i >= 0; i--) {
    const h = 2 + Math.round(Math.sin((i / 17) * Math.PI * 0.8) * 3.4);
    rect(ctx, 18 + i, 6 - h, 1, h, '#efe0ba');
    rect(ctx, 18 - i, 6 - h, 1, h, i ? '#fffaea' : '#b59a72');
    rect(ctx, 18 + i, 5, 1, 1, '#b59a72');
    rect(ctx, 18 - i, 5, 1, 1, '#d9c39a');
    if (i < 4 || i > 14 || hash(i, 4, 94) < 0.25) continue;
    rect(ctx, 18 - i, 7 - h, 1, 1, '#8b83a6');
    rect(ctx, 18 + i, 7 - h, 1, 1, '#8b83a6');
  }
  return canvas;
}

/** The open book on top of the stack, its pages turning over. */
export function openBook({ ctx, x, g, time, night, reducedMotion, glow }: SceneFrame) {
  const cx = x + BOOKS.dx;
  const y = g + BOOKS.top + 5;
  ctx.drawImage(keep('openBook', lyingOpen), cx - 18, y - 7);
  for (let page = 0; page < 3; page++) {
    const u = reducedMotion ? 0.3 + page * 0.22 : (time / 2.4 + page * 0.3) % 1.5;
    if (u >= 1) continue;
    const angle = (0.5 - 0.5 * Math.cos(u * Math.PI)) * Math.PI;
    for (let i = 0; i <= 16; i++) {
      // The page bends, so its edge trails behind.
      const a = angle - Math.sin(angle) * 0.5 * (i / 16);
      rect(ctx, cx + Math.cos(a) * i, y - 3 - Math.sin(a) * i * 0.85, 1, 2, a < Math.PI / 2 ? '#efe0ba' : '#fffaea');
    }
  }
  if (night > 0.05) glow(cx, y - 6, 24, '#ffe7a8', 0.16 * night);
}

/** Hands of a clock running fast enough to notice. */
export function clockHands(ctx: Ctx, cx: number, cy: number, r: number, time: number, color: string) {
  const minute = time / 9 + 1.1;
  const hour = minute / 12 + 4.1;
  line(ctx, cx, cy, cx + Math.cos(minute) * r, cy + Math.sin(minute) * r, color);
  line(ctx, cx, cy, cx + Math.cos(hour) * r * 0.6, cy + Math.sin(hour) * r * 0.6, color);
}
