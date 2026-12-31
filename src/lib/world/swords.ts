import { createSurface, Ctx, rect } from './draw';

/** Room for the three blades on either side, including the light along their edges. */
export const SWORD_REACH = 46;

const BLADES = [
  { x: 18, y: 4, length: 50, lean: 11 },
  { x: 26, y: 10, length: 37, lean: 11 },
  { x: 34, y: 17, length: 25, lean: 9 },
];

const WHITE = '#f6ffff';
const ICE = '#96ffff';
const BLUE = '#279eff';
const DEEP = '#2046d9';

/** Offset whole scanlines instead of rotating the sprite, keeping the cutting edge sharp. */
function forgeBlade({ length, lean }: typeof BLADES[number]) {
  const [sprite, ctx] = createSurface(lean + 16, length + 8);
  for (let row = 0; row < length; row++) {
    const x = 8 + Math.round(row * lean / length);
    const y = row + 4;
    const tip = length - row;
    const grip = row < 7;
    const half = grip ? 0 : tip <= 2 ? 0 : tip <= 9 || row > length * 0.7 ? 1 : 2;
    rect(ctx, x - half - 3, y - 1, half * 2 + 7, 3, '#215aff24');
    rect(ctx, x - half - 1, y, half * 2 + 3, 1, DEEP);
    rect(ctx, x - half, y, half * 2 + 1, 1, ICE);
    if (half) rect(ctx, x, y, half, 1, BLUE);
    rect(ctx, x - half, y, 1, 1, grip ? BLUE : WHITE);
    if (row === 1) rect(ctx, x - 1, y, 3, 1, ICE);
  }
  // A winged crossguard and a bright central stone distinguish the grip from the blade.
  const guard = 8 + Math.round(7 * lean / length);
  for (const side of [-1, 1]) {
    for (let i = 1; i <= 4; i++) {
      const y = 11 - Math.floor(i / 2);
      rect(ctx, guard + i * side, y - 1, 1, 4, DEEP);
      rect(ctx, guard + i * side, y, 1, 2, ICE);
      rect(ctx, guard + i * side, y, 1, 1, WHITE);
    }
  }
  rect(ctx, guard - 1, 10, 3, 4, BLUE);
  rect(ctx, guard, 10, 1, 3, WHITE);
  return sprite;
}

let blades: HTMLCanvasElement[] | undefined;

/** Origin is the centre line at the top of the character frame. */
export function drawSwords(ctx: Ctx, time: number) {
  blades ??= BLADES.map(forgeBlade);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    for (let i = 0; i < BLADES.length; i++) {
      const blade = BLADES[i];
      const phase = time * 2.4 + i * 1.5 + side * 0.45;
      const x = blade.x + Math.round(Math.sin(phase * 0.5));
      const y = blade.y + Math.round(2 * Math.sin(phase));
      ctx.drawImage(blades[i], x - 8, y - 4);
      // A tiny star catches the guard at the top of its arc.
      if (Math.sin(phase) < -0.88) {
        rect(ctx, x + 2, y + 4, 1, 7, WHITE);
        rect(ctx, x, y + 7, 5, 1, WHITE);
      }
    }
    ctx.restore();
  }
}
