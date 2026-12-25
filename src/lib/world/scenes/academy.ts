import { arch, bricks, Ctx, rect, roof } from '../draw';
import { zoneX } from '../zones';
import { capToss, chalkDust, paperPlanes } from './academy-air';
import { campusLights, paintCampus } from './academy-campus';
import { classroom, ROOM, SASH, SASHES, windowPupils } from './academy-class';
import { cheer, keep, sprite } from './academy-sprites';
import { BOOKS, clockHands, openBook, paintYard, register } from './academy-yard';
import { CLAY, GOLD, paving, PLASTER, VOID, WINDOW, WOOD } from './kit';
import type { SceneFrame, ZoneScene } from './scene';

const CLOCK_Y = -47;

function clockFace(ctx: Ctx, x: number, y: number) {
  for (let row = -10; row <= 10; row++) {
    const s = Math.round(Math.sqrt(108 - row * row));
    rect(ctx, x - s, y + row, s * 2 + 1, 1, WOOD[2]);
    if (Math.abs(row) > 8) continue;
    const inner = Math.round(Math.sqrt(74 - row * row));
    rect(ctx, x - inner, y + row, inner * 2 + 1, 1, '#fff6dc');
    rect(ctx, x + inner - 1, y + row, 2, 1, '#e4d0a4');
  }
  for (const [dx, dy] of [[0, -7], [7, 0], [0, 7], [-7, 0]]) rect(ctx, x + dx, y + dy, 1, 1, '#8a3a2b');
}

const FLAG = [
  'rrrrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrrrr', 'rrrwwwwwwrrwwwwwwrrrrr', 'rrrwwwwwwwwwwwwwwrrrrr', 'rrrwiiiiwwwwiiiiwrrrrr',
  'rrrwwwwwwggwwwwwwrrrrr', 'rrrwiiiiwggwiiiiwrrrrr', 'rrrwwwwwwggwwwwwwrrrrr', 'rrrrwwwwwggwwwwwrrrrrr', 'rrrrrrrrrwwrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrr', 'yyyyyyyyyyyyyyyyyyyyyy',
];

/** An open book on red, rippling from the pole outwards. */
function flag({ ctx, x, g, time }: SceneFrame) {
  const image = keep('flag', () => sprite(FLAG, { r: '#c8443c', w: '#fff6dc', i: '#a08a94', g: '#d8b98a', y: GOLD }));
  for (let c = 0; c < 22; c++) {
    const lift = Math.sin(time * 4 - c * 0.42) * Math.min(1, c / 7) * 1.6;
    ctx.drawImage(image, c, 0, 1, 12, x + 1 + c, g - 157 + Math.round(lift), 1, 12);
    if (Math.cos(time * 4 - c * 0.42) > 0.55) {
      ctx.globalAlpha = 0.22;
      rect(ctx, x + 1 + c, g - 157 + Math.round(lift), 1, 12, '#3a1030');
      ctx.globalAlpha = 1;
    }
  }
}

function bell({ ctx, x: cx, g, time, swing }: SceneFrame) {
  const wobble = Math.sin(time * 11) * swing.bell;
  const x = cx + Math.round(wobble * 5);
  const y = g - 90;
  [3, 4, 5, 5, 6, 6, 7, 9].forEach((s, row) => {
    rect(ctx, x - s, y + 3 + row * 2, s * 2, 2, '#d8a428');
    rect(ctx, x - s, y + 3 + row * 2, s, 2, '#ffe07a');
  });
  rect(ctx, x - 1 - Math.round(wobble * 3), y + 19, 3, 3, '#7a4a0c');
  // Ringing marks either side of the tower.
  const loud = cheer(swing.bell);
  if (loud > 0.2)
    for (const side of [-1, 1])
      for (let i = 0; i < 2; i++) {
        const h = 5 + i * 4;
        const reach = 25 + i * 5 + Math.round(Math.sin(time * 11));
        rect(ctx, cx + side * reach, g - 80 - (h >> 1), 1, h, '#ffe07a');
        for (const end of [-1, 1]) rect(ctx, cx + side * (reach - 1), g - 80 + end * ((h >> 1) + 1), 1, 1, '#ffe07a');
      }
}

export const academy: ZoneScene = {
  zone: 'academy',

  paintBackdrop: paintCampus,

  paintLandmark(ctx, g) {
    const x = zoneX('academy');
    paving(ctx, x - 130, x + 172, g, PLASTER);
    paintYard(ctx, x, g);

    bricks(ctx, x - 88, g - 62, 176, 62, PLASTER);
    roof(ctx, x - 54, g - 84, 40, 22, CLAY);
    roof(ctx, x + 54, g - 84, 40, 22, CLAY);
    bricks(ctx, x - 20, g - 98, 40, 98, PLASTER);
    roof(ctx, x, g - 122, 27, 24, CLAY);
    rect(ctx, x, g - 160, 1, 39, '#d8c49a');
    rect(ctx, x - 1, g - 162, 3, 3, GOLD);
    arch(ctx, x - 12, g - 92, 24, 26, VOID, PLASTER[4]);
    for (const side of [-1, 1]) rect(ctx, x + side * 17 - 2, g - 62, 4, 62, PLASTER[3]);
    clockFace(ctx, x, g + CLOCK_Y);
    arch(ctx, x - 9, g - 30, 18, 30, WOOD[2], PLASTER[4]);
    rect(ctx, x, g - 26, 1, 26, WOOD[0]);
    for (const dx of [-3, 2]) rect(ctx, x + dx, g - 14, 2, 2, GOLD);

    // The classroom wall is cut away; the lesson itself is live.
    rect(ctx, x + ROOM.dx - 2, g + ROOM.dy - 2, ROOM.w + 4, ROOM.h + 4, WOOD[2]);
    rect(ctx, x + ROOM.dx - 2, g + ROOM.dy - 2, ROOM.w + 4, 1, WOOD[4]);
    rect(ctx, x + ROOM.dx - 2, g + ROOM.dy - 2, 1, ROOM.h + 4, WOOD[3]);

    for (const dx of SASHES) {
      const left = x + dx - SASH.w / 2;
      const top = g + SASH.dy;
      rect(ctx, left - 1, top - 2, SASH.w + 2, SASH.h + 3, WOOD[2]);
      rect(ctx, left, top, SASH.w, SASH.h, VOID);
      for (const sx of [left - 4, left + SASH.w + 1]) {
        rect(ctx, sx, top - 1, 3, SASH.h + 1, '#2f7a68');
        rect(ctx, sx, top - 1, 1, SASH.h + 1, '#62b59a');
        for (let row = 2; row < SASH.h; row += 3) rect(ctx, sx, top + row, 3, 1, '#215548');
      }
      rect(ctx, left - 3, top + SASH.h, SASH.w + 6, 2, PLASTER[4]);
      rect(ctx, left - 3, top + SASH.h + 2, SASH.w + 6, 1, PLASTER[0]);
    }
    // Paper bunting under the left eaves.
    for (let i = 0; i < 11; i++) {
      const bx = x - 86 + i * 6;
      rect(ctx, bx, g - 59, 6, 1, WOOD[2]);
      for (let row = 0; row < 3; row++) rect(ctx, bx + 1 + (row >> 1), g - 58 + row, 4 - (row >> 1) * 2, 1, ['#e85d4a', '#3f86e0', '#f2b632', '#3fae78'][i % 4]);
    }
  },

  lamps(g) {
    const x = zoneX('academy');
    return SASHES.map((dx, i) => ({
      zone: 'academy' as const, x: x + dx - SASH.w / 2, y: g + SASH.dy, w: SASH.w, h: SASH.h, color: WINDOW, at: 0.1 + i * 0.12,
    }));
  },

  paintBehind(frame) {
    campusLights(frame);
    chalkDust(frame, BOOKS.dx, BOOKS.top - 10);
    paperPlanes(frame);
    capToss(frame);
  },

  paintFront(frame) {
    const { ctx, x, g, time } = frame;
    classroom(frame);
    windowPupils(frame);
    register(frame);
    openBook(frame);
    clockHands(ctx, x, g + CLOCK_Y, 6, time, '#3a2230');
    flag(frame);
    bell(frame);
  },
};
