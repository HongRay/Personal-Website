import { Ctx, Ramp, rect } from '../draw';
import type { ZoneId } from '../zones';

/** Colours and pieces shared by the landmarks. */
export const STONE: Ramp = ['#34384f', '#50566f', '#737b94', '#99a1b6', '#c6ccd9'];
export const SAND: Ramp = ['#57402f', '#80604a', '#ad8761', '#cfac7e', '#ecd3a4'];
export const SLATE: Ramp = ['#1c2a57', '#29408a', '#3d5cb4', '#7391dc'];
export const CLAY: Ramp = ['#5a231f', '#8a3a2b', '#b5553a', '#dc8456'];
export const PLASTER: Ramp = ['#8d7f78', '#b7a898', '#d9cab2', '#efe4cd', '#fbf5e6'];
export const WOOD: Ramp = ['#26160f', '#432817', '#643e23', '#8a5932', '#b27c48'];
export const GOLD = '#fabc2d';
export const NAVY = '#254194';
export const VOID = '#141329';
export const WINDOW = '#ffd36b';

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

/** Swaps the grass for paving under built-up places. */
export function paving(ctx: Ctx, from: number, to: number, ground: number, ramp: Ramp) {
  rect(ctx, from, ground - 1, to - from, 9, ramp[1]);
  rect(ctx, from, ground - 1, to - from, 1, ramp[4]);
  for (let x = from; x < to; x += 13) {
    rect(ctx, x, ground, 1, 4, ramp[0]);
    rect(ctx, x + 6, ground + 4, 1, 4, ramp[0]);
  }
  rect(ctx, from, ground + 4, to - from, 1, ramp[0]);
  rect(ctx, from, ground + 8, to - from, 1, ramp[0]);
}
