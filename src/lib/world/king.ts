import { createSurface, Ctx, rect } from './draw';

/** Hong Ray, King of the Slimes: painted from code so he can walk, wave and cheer. */
export type KingMood = 'idle' | 'walk' | 'wave' | 'cheer';

export const KING_WIDTH = 46;
export const KING_HEIGHT = 58;

const INK: Record<string, string> = {
  H: '#4a3727', D: '#32241a', L: '#6d5239', S: '#f5be85', s: '#d6955c', B: '#f09c7c',
  G: '#33261f', W: '#fff4e6', E: '#17120f', M: '#8a4a34',
};

const HEAD = [
  '......HHHHHH......',
  '....HHLLHHHHHH....',
  '...HLLLHHHHHHHH...',
  '..HHLLHHHHHHHHHD..',
  '..HHHHHHHHHHHHHD..',
  '..HHHHSHHHHHHHHD..',
  '..HHSSSSHHHHHSHD..',
  '..HSSSSSSSHHSSSD..',
  '..SGGGGGSGGGGGSS..',
  '.SSGWWWGGGWWWGSSs.',
  '.SSGWEWGSGWEWGSSs.',
  '.sSGWEWGSGWEWGSs..',
  '..SBGGGSSSGGGBSs..',
  '..SSSSSSsSSSSSss..',
  '...SSMSSSSSMSss...',
  '....SSMMMMMSss....',
  '......sSSSss......',
];

const SHIRT = { base: '#54565c', light: '#70737b', dark: '#393a40', button: '#a4703f' };
const PANTS = { base: '#c69c58', light: '#dcb674', dark: '#997740' };
const SHOE = { base: '#f1d7aa', dark: '#b99a6d' };
const SKIN = { base: '#f5be85', dark: '#d6955c' };
const CAPE = { base: '#b3263a', dark: '#7c1830', trim: '#f4f0ff' };
const CROWN = { base: '#fabc2d', light: '#fff0a0', dark: '#b8730f', gem: '#3f8fe8' };

function arm(ctx: Ctx, side: -1 | 1, cx: number, shoulder: number, pose: 'down' | 'up' | 'thumb', swing: number) {
  const x = cx + side * 9 - (side < 0 ? 4 : 0);
  if (pose === 'up') {
    rect(ctx, x + side * 1, shoulder - 3, 4, 7, SHIRT.base);
    rect(ctx, x + side * 3, shoulder - 10, 3, 8, SKIN.base);
    rect(ctx, x + side * 3 + swing, shoulder - 15, 5, 6, SKIN.base);
    rect(ctx, x + side * 3 + swing, shoulder - 17, 1, 2, SKIN.base);
    rect(ctx, x + side * 3 + swing + 2, shoulder - 18, 1, 3, SKIN.base);
    rect(ctx, x + side * 3 + swing + 4, shoulder - 17, 1, 2, SKIN.base);
    return;
  }
  rect(ctx, x, shoulder, 4, 7, side < 0 ? SHIRT.light : SHIRT.dark);
  if (pose === 'thumb') {
    rect(ctx, x - side, shoulder + 7, 4, 4, SKIN.base);
    rect(ctx, x - side * 3, shoulder + 5, 5, 5, SKIN.base);
    rect(ctx, x - side * 2 + 1, shoulder + 2, 2, 3, SKIN.base);
    rect(ctx, x - side * 3, shoulder + 9, 5, 1, SKIN.dark);
    return;
  }
  rect(ctx, x + swing, shoulder + 7, 3, 6, SKIN.base);
  rect(ctx, x + swing, shoulder + 13, 4, 3, SKIN.dark);
}

function paintBody(ctx: Ctx, mood: KingMood, frame: number, blinking: boolean) {
  const cx = KING_WIDTH / 2;
  const step = mood === 'walk' ? [0, 2, 0, -2][frame % 4] : 0;
  const bob = mood === 'walk' ? frame % 2 : mood === 'cheer' ? frame % 2 : frame % 8 > 5 ? 1 : 0;
  const reach = step * 1.5;
  const foot = KING_HEIGHT - 2;
  const hip = foot - 12;
  const shoulder = hip - 13 + bob;
  const head = shoulder - 16;

  // Cape first, so it hangs behind him.
  for (let i = 0; i < 21; i++) {
    const half = 8 + Math.round(i * 0.24);
    rect(ctx, cx - half - step, shoulder + i, half * 2, 1, i > 18 ? CAPE.trim : CAPE.base);
    if (i <= 18) rect(ctx, cx + half - 4 - step, shoulder + i, 4, 1, CAPE.dark);
  }

  for (const side of [-1, 1] as const) {
    const lift = side * step > 0 ? 1 : 0;
    const x = cx + (side < 0 ? -7 : 1) + side * reach;
    rect(ctx, x, hip - 1, 6, 10 - lift, side < 0 ? PANTS.base : PANTS.dark);
    rect(ctx, x, hip - 1, 2, 10 - lift, side < 0 ? PANTS.light : PANTS.base);
    rect(ctx, x + 1, foot - 3 - lift, 4, 1, SKIN.dark);
    rect(ctx, x - 1, foot - 2 - lift, 8, 3, SHOE.base);
    rect(ctx, x - 1, foot - lift, 8, 1, SHOE.dark);
  }

  rect(ctx, cx - 8, shoulder, 16, 14, SHIRT.base);
  rect(ctx, cx - 9, shoulder + 2, 18, 11, SHIRT.base);
  rect(ctx, cx - 9, shoulder + 2, 3, 11, SHIRT.light);
  rect(ctx, cx + 5, shoulder + 2, 4, 12, SHIRT.dark);
  rect(ctx, cx + 1, shoulder + 4, 5, 1, SHIRT.dark);
  rect(ctx, cx + 1, shoulder + 5, 1, 4, SHIRT.dark);
  for (let i = 0; i < 4; i++) rect(ctx, cx - 1, shoulder + 2 + i * 3, 1, 1, SHIRT.button);

  const waving = mood === 'wave';
  const cheering = mood === 'cheer';
  arm(ctx, -1, cx, shoulder + 1, cheering ? 'thumb' : 'down', -step / 2);
  arm(ctx, 1, cx, shoulder + 1, waving ? 'up' : cheering ? 'thumb' : 'down', waving ? [-2, 0, 2, 0][frame % 4] : step / 2);

  HEAD.forEach((row, y) => [...row].forEach((key, x) => {
    if (key === '.') return;
    const closed = blinking && (key === 'E' || key === 'W');
    rect(ctx, cx - 9 + x, head + y, 1, 1, closed ? (key === 'E' ? INK.G : INK.S) : INK[key]);
  }));
  // The one hair that never lies flat.
  rect(ctx, cx - 5, head - 1, 1, 2, INK.H);

  rect(ctx, cx - 7, head - 2, 14, 4, CROWN.base);
  rect(ctx, cx - 7, head + 1, 14, 1, CROWN.dark);
  rect(ctx, cx - 7, head - 2, 14, 1, CROWN.light);
  for (const [dx, h] of [[-7, 4], [-1, 6], [5, 4]]) {
    rect(ctx, cx + dx, head - 2 - h, 2, h, CROWN.base);
    rect(ctx, cx + dx, head - 2 - h, 1, h, CROWN.light);
  }
  rect(ctx, cx - 1, head - 1, 2, 2, CROWN.gem);
}

const cache = new Map<string, HTMLCanvasElement>();

/** A finished frame with a dark pixel outline. Frames are painted once and reused. */
export function kingFrame(mood: KingMood, frame: number, blinking = false): HTMLCanvasElement {
  const index = frame % 8;
  const key = `${mood}${index}${blinking}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const [body, bodyCtx] = createSurface(KING_WIDTH, KING_HEIGHT);
  paintBody(bodyCtx, mood, index, blinking);
  const [shadow, shadowCtx] = createSurface(KING_WIDTH, KING_HEIGHT);
  shadowCtx.drawImage(body, 0, 0);
  shadowCtx.globalCompositeOperation = 'source-in';
  shadowCtx.fillStyle = '#1b1420';
  shadowCtx.fillRect(0, 0, KING_WIDTH, KING_HEIGHT);
  const [result, ctx] = createSurface(KING_WIDTH, KING_HEIGHT);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(shadow, dx, dy);
  ctx.drawImage(body, 0, 0);
  cache.set(key, result);
  return result;
}

const EDGE = 16;
/** How quickly he changes his place on screen, in pixels a second. */
const STEP_SPEED = 70;
const DROP_HEIGHT = 260;

/** Walks after his slimes, stopping to wave. */
export class King {
  x: number;
  /** Height above the ground while he drops in for the first time. */
  private lift = DROP_HEIGHT;
  private stride = 0;
  private fall = 0;
  private facing = 1;
  private walking = false;
  private clock = 0;
  private blink = 2;
  private mood: KingMood = 'wave';
  private moodUntil = 6;

  constructor(x: number) {
    this.x = x;
  }

  show(mood: KingMood, seconds: number) {
    this.mood = mood;
    this.moodUntil = this.clock + seconds;
  }

  hit(x: number, y: number, ground: number) {
    return Math.abs(x - this.x) < 11 && y > ground - 52 && y < ground;
  }

  /** Goes straight to his place, for readers who prefer less motion. */
  settle(x: number) {
    this.x = x;
    this.lift = 0;
    this.walking = false;
  }

  /** stroll is the direction of travel (-1, 0 or 1) and pace how fast the ground passes below. */
  update(dt: number, home: number, stroll: number, pace: number, left: number, right: number) {
    this.clock += dt;
    this.blink -= dt;
    if (this.blink < -0.12) this.blink = 2 + Math.random() * 3;
    if (this.lift > 0) {
      this.fall += 760 * dt;
      this.lift = Math.max(0, this.lift - this.fall * dt);
      this.x = home;
      return;
    }

    this.x = Math.max(left + EDGE, Math.min(right - EDGE, this.x));
    const gap = home - this.x;
    this.walking = stroll !== 0 || Math.abs(gap) > (this.walking ? 4 : 24);
    if (!this.walking) return;
    const speed = Math.min(STEP_SPEED, 10 + Math.abs(gap) * 1.5);
    this.facing = stroll || Math.sign(gap) || this.facing;
    this.x += Math.sign(gap) * Math.min(Math.abs(gap), speed * dt);
    // One frame for every few pixels of ground, so his feet keep up with it instead of sliding.
    this.stride += dt * Math.max(4, Math.min(14, Math.max(pace, stroll ? 0 : speed) / 7));
  }

  draw(ctx: Ctx, cameraX: number, ground: number) {
    const mood = this.walking ? 'walk' : this.clock < this.moodUntil ? this.mood : 'idle';
    const frame = mood === 'walk' ? this.stride : this.clock * (mood === 'idle' ? 3 : 8);
    const sprite = kingFrame(mood, Math.floor(frame), this.blink < 0);
    const x = Math.round(this.x - cameraX);
    ctx.save();
    ctx.translate(x, ground - KING_HEIGHT + 2 - Math.round(this.lift));
    if (this.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(sprite, -KING_WIDTH / 2, 0);
    ctx.restore();
  }
}
