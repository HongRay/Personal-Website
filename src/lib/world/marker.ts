import { rasterText, textWidth } from '@/lib/pixelfx/core/font.js';
import { Ctx, rect } from './draw';

export const CLICK_LABEL = 'CLICK ME';
const INK = '#141a3a';

export const ARROW_HEIGHT = 11;
const LINE = 7;
/** Label sizes include a one-pixel outline. Labels may run over several lines. */
export const labelHeight = (text: string) => text.split('\n').length * LINE;
export const labelWidth = (text: string) => Math.max(...text.split('\n').map((line) => Math.ceil(textWidth(line, 'mini')))) + 2;

/** The gold arrow. (cx, top) is its top centre; flipped, it points up. */
export function drawArrow(ctx: Ctx, cx: number, top: number, flipped = false) {
  const row = (dx: number, dy: number, w: number, h: number, color: string) =>
    rect(ctx, cx + dx, flipped ? top + ARROW_HEIGHT - dy - h : top + dy, w, h, color);
  row(-3, 0, 7, 6, INK);
  for (let i = 0; i < 6; i++) row(-6 + i, 5 + i, 13 - i * 2, 1, INK);
  row(-2, 1, 5, 5, '#fabc2d');
  for (let i = 0; i < 4; i++) row(-4 + i, 6 + i, 9 - i * 2, 1, '#fabc2d');
  row(-2, 1, 1, 6, '#fff0a0');
}

/** Small outlined words, centred on cx. */
export function drawLabel(ctx: Ctx, text: string, cx: number, top: number) {
  const plot = (color: string, grow: number) => {
    ctx.fillStyle = color;
    text.split('\n').forEach((line, i) => {
      const left = Math.round(cx - labelWidth(line) / 2) + 1;
      const y = Math.round(top) + 1 + i * LINE;
      rasterText(line, 'mini', (px: number, py: number) =>
        ctx.fillRect(left + px - grow, y + py - grow, 1 + grow * 2, 1 + grow * 2));
    });
  };
  plot(INK, 1);
  plot('#ffffff', 0);
}
