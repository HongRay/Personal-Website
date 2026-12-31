import { createSurface, Ctx, rect } from './draw';
import { drawSwords, SWORD_REACH } from './swords';

/** Hong Ray, the slimes' guardian. The saved quest ID remains 'king'. */
export type KingMood = 'idle' | 'walk' | 'wave' | 'cheer';

export const KING_WIDTH = 46;
export const KING_HEIGHT = 58;

// The same sprite is used on the ground and in the little framed portrait.
const INK: Record<string, string> = {
  k: '#181527', h: '#222233', q: '#3c3c4a', D: '#515164', H: '#666677', l: '#777799', u: '#9b9bb1',
  S: '#ffeceb', s: '#ffcdd6', t: '#db8797',
  W: '#fffef6', w: '#ececf4', v: '#b6bad1',
  G: '#fff1a2', g: '#f4bb59', o: '#c77937', d: '#693643',
  A: '#a2ffff', a: '#20d6f5', j: '#2855b3', F: '#090910', I: '#363644', e: '#838293',
  R: '#ff6c56', r: '#d32642', c: '#961b3d', p: '#530f32',
  B: '#575370', n: '#373149', N: '#221e33',
};

// Left-facing three-quarter view. The fringe overlaps the rims and the far lens is narrower.
const HEAD = [
  '..............hhhh..................',
  '............hhHDqqh....hhh..........',
  '..............hHHDqh.hhDDh..........',
  '.........hhhhhhDHHDDhDDqh...........',
  '.......hDDDDDDDDqDDDqqqqqhh.........',
  '......hDHllllHHDqDDDDDDDDqqhh.......',
  '.....hhDHHHHHDHHDDDDHHHDDDDDqh......',
  '.....hDHHHlHDHHlHHHHHHHHDDDDDDh.....',
  '....hHHDHlHHHHHlHlllHHHHHDDDDDDh....',
  '....hhDHHHHHHHHHllllHHHHHHDDDDDqh...',
  '...hDHllHHHHHHHHullllDHHHHDHDDqqh...',
  '...DHlHlllHHlHHlDluullHDDDHDHDDqqh..',
  '..hHullllllHlHHlHDHHllllHDDDDHqqqh..',
  '.hHlullulllllDHlHHHlHHHDHHDDqDDqqhh.',
  '..hHlllulllllDDulHHHlHHHDDHDDqDhhh..',
  '..hDDlHuullllHhHllHDulllllHDHDqqqkh.',
  '..HDHHDluuuuulDhuuuHlulluuuqDHDqqhhh',
  '.hHDllqlluuuuulhluulHuuulllhqDHhqqh.',
  '.hDqllhHlllllllDhullhHullHHlhqqqhqh.',
  'hDqhllDhHHqHDHHlhhHHHhhHlHHHHHhqqhh.',
  '.hqhHuHDhHDqHHHHhkhHlhshHlHDqDDhhh..',
  '..hDDulHDhFFFhDHHhshHHhShhDDhqhkhhh.',
  '..hHDqFFSSSSFSshhFFShhhFFShDDhkhhh..',
  '...hHFSWSSSSFSssFSSSSSSWSFshhhFSWW..',
  '....hFSSSSSSFFFFFSSSSSSSSFFFFFFStW..',
  '....hFSSSSSSFSSSFSSSSSSSSFShDhFtSW..',
  '.....FWWWWWWFSSSFWSSSSSWWFShDhFSWW..',
  '.....WFWWWWFWWWWWFWWWWWWFSShhSSWs...',
  '......WFFFFWWWWWWWFFFFFFSSshsSst....',
  '.......WWWWWWWWWWWWWWSSSSssttt......',
  '........WWWWWWFFWWWWSSSsss..........',
  '.........SSWWWWWWWSSSSss............',
  '...........sSSSSSSSsss..............',
  '.............sssssss................',
];

const FAR_EYE = ['FFF', 'FWI', 'FIe', 'Iev'];
const NEAR_EYE = ['FFFFh', 'FWII.', 'FIeI.', 'IevI.'];

// The chin sits one pixel above the collar. The second row tucks into its opening.
const NECK = ['ttsst', '.Sst.'];

// The collar, brooch and belt sit towards the far shoulder.
const COAT = [
  'rcpNNNNNNNpcc',
  'cgNnwWvnNNogc',
  'ognvWWWwnNngo',
  'ognnAAgnNNngo',
  'ogNnajonNNNgo',
  'ogNNgoNNNNNgo',
  'ogNgwWogNNNgo',
  'ogNwWWwgNNNgo',
  'ogkddgggddkgo',
  'rgkdgogGdkkgc',
  'rgNNvwwvNNNgc',
  'rgNvwwwwvNNgc',
  'goNwwvvwwvNog',
];

const SHOULDER = ['.Rrrcc', 'Rrrrcc', 'Gggggo', 'cdoood'];

const BOOT = [
  '.NNnnN.', '.NnnNN.', '.NnnNN.', '.doggg.',
  '.kBnNk.', '.kNnNk.', '.kNnNk.', '.kNnnBg', '.kNNNNk', '.kkkkkk',
];

const SLEEVE = [
  'BnnNN', 'BnnNN', 'BnnNN', 'nnnNN', 'Ggggo', 'doooh',
  'tSSst', 'sSSst', '.sst.',
];

// The elbow stays by the ribs while the hand pivots just below the cheek.
const BENT_ARM = [
  '....Ggggo', '....doood', 'nN..BnnNk', 'BnN.BnnNk',
  'nBnnnnNNk', '.nnnnNNk.', '..NNNNk..',
];

const HAND = ['.S.S.', '.SsSs', 'SSSSs', 'sSSst', '.sst.'];
const THUMB = [
  '.S...', '.Ss..', '.Ssss', 'SSSst', 'sSSst', '.stt.',
  'Ggggo', 'BnnNN', '.nnN.',
];

function stamp(ctx: Ctx, art: string[], x: number, y: number, flip = false) {
  art.forEach((row, dy) => {
    for (let i = 0; i < row.length; i++) {
      const color = INK[row[i]];
      if (color) rect(ctx, x + (flip ? row.length - 1 - i : i), y + dy, 1, 1, color);
    }
  });
}

// Two separate coat tails trail behind the legs, edged with gold.
function coatTails(ctx: Ctx, cx: number, y: number, sway: number) {
  for (let row = 0; row < 17; row++) {
    const flare = Math.floor(row * row / 50);
    const drift = Math.round(sway * row / 17);
    const width = row > 11 ? 17 - row : 6;
    for (const side of [-1, 1]) {
      const edge = cx + side * (7 + flare) + drift;
      rect(ctx, edge, y + row, -side * width, 1, INK.p);
      rect(ctx, edge, y + row, -side * Math.ceil(width * 0.65), 1, side < 0 ? INK.r : INK.c);
      rect(ctx, edge, y + row, -side, 1, row > 10 ? INK.g : INK.o);
    }
  }
}

function paintBody(ctx: Ctx, mood: KingMood, frame: number, blinking: boolean) {
  const cx = KING_WIDTH / 2;
  const walking = mood === 'walk';
  const cheer = mood === 'cheer';
  const swing = [0, 1, 2, 1, 0, -1, -2, -1][frame];
  const bob = walking ? frame % 2 : cheer ? -Number(swing !== 0) : Number(frame > 5);
  const head = 1 + bob;
  const shoulder = head + HEAD.length + 1;
  const stride = walking ? [5, 3, 0, -3, -5, -3, 0, 3][frame] : 0;
  coatTails(ctx, cx, shoulder, walking ? 3 - frame % 2 : Math.sign(swing));

  for (const side of [-1, 1] as const) {
    const lift = walking ? Math.max(0, side * swing) : 0;
    const x = cx + side * (walking ? 1 + stride : 3) - 3;
    stamp(ctx, BOOT, x, KING_HEIGHT - BOOT.length - 1 - lift, true);
    // The far arm passes behind the coat and the near arm swings in front.
    if (side === 1) stamp(ctx, COAT, cx - 7, shoulder);
    if (cheer) {
      stamp(ctx, THUMB, cx + side * 8 - 2, shoulder + 3, side < 0);
    } else if (side === 1 && mood === 'wave') {
      stamp(ctx, BENT_ARM, cx + 6, shoulder + 1);
      stamp(ctx, HAND, cx + 10 + Math.sign(swing), shoulder + 1 - HAND.length);
    } else {
      const sleeve = cx + side * (8 - Math.round(stride / 3)) - 2;
      stamp(ctx, SLEEVE, sleeve, shoulder + 3 - lift, side < 0);
    }
  }

  stamp(ctx, SHOULDER, cx - 10, shoulder);
  stamp(ctx, SHOULDER, cx + 4, shoulder, true);
  stamp(ctx, NECK, cx - 3, shoulder - 1);
  stamp(ctx, HEAD, cx - 18, head);
  if (blinking) {
    rect(ctx, cx - 11, head + 25, 4, 1, INK.F);
    rect(ctx, cx + 1, head + 25, 5, 1, INK.F);
  } else {
    stamp(ctx, FAR_EYE, cx - 11, head + 23);
    stamp(ctx, NEAR_EYE, cx + 1, head + 23);
  }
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
  shadowCtx.fillStyle = INK.k;
  shadowCtx.fillRect(0, 0, KING_WIDTH, KING_HEIGHT);
  const [result, ctx] = createSurface(KING_WIDTH, KING_HEIGHT);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(shadow, dx, dy);
  ctx.drawImage(body, 0, 0);
  cache.set(key, result);
  return result;
}

const EDGE = SWORD_REACH;
/** How quickly he changes his place on screen, in pixels a second. */
const STEP_SPEED = 70;
const DROP_HEIGHT = 260;

/** Walks after his slimes, stopping to wave. */
export class King {
  x: number;
  /** Height above the ground while he drops in for the first time. */
  private lift = DROP_HEIGHT;
  private hover = 0;
  private stride = 0;
  private fall = 0;
  private facing = -1;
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

  /** Shared by the sprite, pointer target, speech balloon and interaction markers. */
  top(ground: number) {
    return ground - KING_HEIGHT + 2 - Math.round(this.lift + this.hover);
  }

  hit(x: number, y: number, ground: number) {
    const top = this.top(ground);
    return Math.abs(x - this.x) < 18 && y >= top && y < top + KING_HEIGHT;
  }

  /** Goes straight to his place, for readers who prefer less motion. */
  settle(x: number) {
    this.x = x;
    this.lift = 0;
    this.hover = 0;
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
    if (!this.walking) {
      const height = 5.5 + 2.5 * Math.sin(this.clock * 2.2);
      this.hover += (height - this.hover) * (1 - Math.exp(-dt * 8));
      return;
    }
    this.hover = 0;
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
    // The shadow stays on the path and shrinks as his boots rise.
    if (this.lift < 24) {
      const radius = 11 - Math.round(this.hover * 0.5);
      rect(ctx, x - radius, ground, radius * 2, 2, '#21163666');
      rect(ctx, x - radius + 3, ground + 1, radius * 2 - 6, 1, '#21163688');
    }
    ctx.save();
    ctx.translate(x, this.top(ground));
    // The portrait and resting pose look left. Mirror the complete pose when heading right.
    if (this.facing > 0) ctx.scale(-1, 1);
    drawSwords(ctx, this.clock);
    ctx.drawImage(sprite, -KING_WIDTH / 2, 0);
    ctx.restore();
  }
}
