import { rasterText, textWidth } from '@/lib/pixelfx/core/font.js';
import { Ctx, rect } from './draw';
import { ToyId } from './toys';
import { ZoneId } from './zones';

/** What the king says in each zone. Lines tied to a toy stop once it has been found. */
export const LINES: Record<ZoneId, { text: string; toy?: ToyId }[]> = {
  arena: [
    { text: 'HI! CLICK ANYTHING!' },
    { text: 'RING THE GONG!', toy: 'gong' },
    { text: 'THAT CHEST IS UNLOCKED', toy: 'chest' },
    { text: 'GRAB A SLIME. THROW IT!', toy: 'slime' },
    { text: 'PRESS THE MOON!', toy: 'orb' },
  ],
  wilds: [{ text: 'SPLASH THE LAKE!', toy: 'lake' }, { text: 'THE FROG IS CLICKABLE', toy: 'frog' }],
  tower: [{ text: 'DRONES! HIT THE DISH!', toy: 'dish' }],
  keep: [{ text: 'POKE A CANDLE!', toy: 'candles' }],
  academy: [{ text: 'RING THE BELL FOR CLASS!', toy: 'bell' }],
  forge: [{ text: 'POP THE FLOATING ICONS!' }, { text: 'HIT THE ANVIL!', toy: 'anvil' }],
  village: [{ text: 'KNOCK ON A DOOR!', toy: 'door' }],
  frontier: [{ text: 'CLICK THE PORTAL!', toy: 'portal' }],
  camp: [{ text: 'FEED THE FIRE!', toy: 'fire' }, { text: 'THANKS FOR WALKING WITH US' }],
};

export const ROYAL_REPLIES = ['MY SLIMES LIKE YOU', 'KEEP CLICKING!', 'TRY THE ARENA ICONS!', 'LONG LIVE THE SLIMES'];

const LINE_HEIGHT = 10;

function wrap(text: string, maxLine: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && textWidth(joined, 'big') <= maxLine) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}

/** A bubble whose tail points at (x, y), kept between two screen edges. */
export function drawBubble(ctx: Ctx, text: string, x: number, y: number, minX: number, maxX: number) {
  // Use the extra horizontal room to keep greetings clear of content above the avatar.
  const lines = wrap(text, Math.max(86, Math.min(112, (maxX - minX) / 3)));
  const w = Math.max(...lines.map((line) => textWidth(line, 'big'))) + 12;
  const h = lines.length * LINE_HEIGHT + 7;
  const left = Math.round(Math.max(minX, Math.min(maxX - w, x - w / 2)));
  const top = Math.round(y - h - 6);
  const ink = '#141a3a';
  rect(ctx, left + 1, top - 1, w - 2, h + 2, ink);
  rect(ctx, left - 1, top + 1, w + 2, h - 2, ink);
  rect(ctx, left, top, w, h, ink);
  rect(ctx, left + 1, top, w - 2, h, '#ffffff');
  rect(ctx, left, top + 1, w, h - 2, '#ffffff');
  for (let i = 0; i < 5; i++) {
    rect(ctx, x - 5 + i, top + h + i, 11 - i * 2, 1, ink);
    if (i < 4) rect(ctx, x - 4 + i, top + h + i, 9 - i * 2, 1, '#ffffff');
  }
  ctx.fillStyle = ink;
  lines.forEach((line, row) =>
    rasterText(line, 'big', (px: number, py: number) => ctx.fillRect(left + 6 + px, top + 5 + row * LINE_HEIGHT + py, 1, 1)));
  return { left: left - 1, top: top - 1, width: w + 2, height: h + 2 };
}
