import { createSurface, Ctx, rect } from './draw';

const GRAVITY = 760;
const REACH = 16;
const EDGE = 14;
const HOP_SECONDS = 0.4;
/** How quickly it changes its place on screen, in pixels a second. */
const STEP_SPEED = 80;

const SKINS = [
  ['#222d67', '#3551b1', '#347beb', '#49bbff', '#8be9ff', '#ddffff'],
  ['#642344', '#c34835', '#f8802e', '#ffb833', '#ffdf63', '#fff9c9'],
  ['#592054', '#ad367a', '#eb5999', '#ff83b0', '#ffbad0', '#ffefff'],
  ['#124356', '#0d8780', '#21bd99', '#68df88', '#acf890', '#f6ffd7'],
] as const;

// A pair of little fins, a shiny domed head and a scalloped jelly base.
const JELLY = [
  '........00......00........',
  '.......05500..00550.......',
  '.......054430034450.......',
  '........0443333440........',
  '.........02222220.........',
  '.......000000000000.......',
  '.....0044555555544400.....',
  '....044554444444444330....',
  '...04555444444333333330...',
  '...05554444333333333320...',
  '..0455444333333333333220..',
  '..0444443333333333333320..',
  '.044443333333333333333220.',
  '.044433333333333333333220.',
  '.043333333333333333332220.',
  '04333333333333333333322210',
  '04333333333333333333222210',
  '03333333333333333332221110',
  '02333333333333333222221110',
  '.022233333333332222211110.',
  '.012222222222222211122210.',
  '..0112211111111111111110..',
  '...00000001111110000000...',
  '..........000000..........',
];

const frames = new Map<number, HTMLCanvasElement>();

function jellyFrame(skin: number, glasses: boolean, facing: number, closed: boolean) {
  const key = skin * 8 + (glasses ? 4 : 0) + (facing < 0 ? 2 : 0) + Number(closed);
  const cached = frames.get(key);
  if (cached) return cached;
  const [canvas, ctx] = createSurface(26, JELLY.length);
  const colors = SKINS[skin];
  JELLY.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '.') rect(ctx, x, y, 1, 1, colors[Number(row[x])]);
    }
  });

  const ink = '#291c41';
  const cx = 13 + facing;
  for (const side of [-1, 1]) {
    const x = cx + side * 5;
    if (glasses) {
      rect(ctx, x - 3, 10, 6, 1, ink);
      rect(ctx, x - 3, 17, 6, 1, ink);
      rect(ctx, x - 4, 11, 1, 6, ink);
      rect(ctx, x + 3, 11, 1, 6, ink);
      rect(ctx, x - 3, 11, 2, 1, '#ffffff');
    }
    if (closed) rect(ctx, x - 2, 14, 4, 1, ink);
    else {
      rect(ctx, x - 1, 12, 3, 4, ink);
      rect(ctx, x - 1, 12, 1, 1, '#ffffff');
    }
    rect(ctx, x + side * 3 - 2, glasses ? 18 : 16, 3, 1, '#ff8a96');
  }
  if (glasses) rect(ctx, cx - 1, 12, 2, 1, ink);
  rect(ctx, cx - 2, 16, 4, 1, ink);
  rect(ctx, cx - 1, 17, 2, 1, '#ac345b');
  frames.set(key, canvas);
  return canvas;
}

/** A springy companion that follows the reader and can be grabbed and flung. */
export class Slime {
  vx = 0;
  vy = 0;
  held = false;
  scale = 1;
  private squash = 0;
  private squashVelocity = 0;
  private nextHop = 1;
  private blink = 2;
  private facing = 1;

  constructor(
    public x: number,
    public y: number,
    private readonly skin = 0,
    private readonly glasses = false,
    /** Its spot in the crowd, counting outwards from the middle. */
    readonly place = 0,
    /** Opens the show by dropping straight onto its spot. */
    private arriving = false,
  ) {}

  hit(x: number, y: number) {
    return Math.abs(x - this.x) < REACH * this.scale && y > this.y - 26 * this.scale && y < this.y + 2;
  }

  grab() {
    this.held = true;
    this.arriving = false;
    this.vx = this.vy = 0;
  }

  drag(x: number, y: number) {
    this.squash += ((y - this.y) * 0.01 - this.squash) * 0.3;
    this.x = x;
    this.y = y + 8;
  }

  release(vx: number, vy: number) {
    this.held = false;
    this.vx = Math.max(-520, Math.min(520, vx));
    this.vy = Math.max(-560, Math.min(420, vy));
  }

  /** Goes straight to its place, for readers who prefer less motion. */
  settle(x: number, ground: number) {
    if (this.held || Math.abs(x - this.x) < 40) return;
    this.arriving = false;
    this.x = x;
    this.y = ground;
    this.vx = this.vy = 0;
  }

  jump(power = 210) {
    this.vy = -power;
    this.squashVelocity = 6;
  }

  /** Returns the impact speed when it lands hard enough to kick up dust. */
  update(dt: number, ground: number, left: number, right: number, home: number, strolling: number, pace: number, gravity = 1): number {
    this.blink -= dt;
    if (this.blink < -0.12) this.blink = 1.5 + Math.random() * 3;
    this.squashVelocity += (-this.squash * 210 - this.squashVelocity * 11) * dt;
    this.squash += this.squashVelocity * dt;
    if (this.held) return 0;

    if (this.arriving) this.x = home;
    else this.x = Math.max(left + EDGE, Math.min(right - EDGE, this.x));

    this.vy += GRAVITY * gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.x < left + 12 && this.vx < 0) this.vx *= -0.7;
    if (this.x > right - 12 && this.vx > 0) this.vx *= -0.7;
    if (!strolling && Math.abs(this.vx) > 4) this.facing = Math.sign(this.vx);
    if (this.y < ground) return 0;

    this.arriving = false;
    const impact = this.vy;
    this.y = ground;
    this.vx *= 0.72 ** (dt * 30);
    const away = home - this.x;
    if (strolling || Math.abs(away) > 40) {
      // Bounce along with the reader, each hop drifting towards its place in the parade.
      this.vx = Math.max(-STEP_SPEED, Math.min(STEP_SPEED, away / HOP_SECONDS));
      if (strolling) this.facing = Math.sign(strolling);
      this.vy = -115 - Math.min(50, pace * 0.2) - Math.random() * 25;
      this.squashVelocity = 6;
      return impact;
    }
    if (impact > 130) {
      this.vy = -impact * 0.42;
      this.squashVelocity = Math.min(9, impact / 45);
      return impact;
    }
    this.vy = 0;
    this.vx *= 0.8 ** (dt * 30);
    this.nextHop -= dt;
    if (this.nextHop <= 0) {
      this.nextHop = 1.2 + Math.random() * 2.4;
      this.vx = (Math.random() - 0.5) * 70;
      this.vy = -120;
      this.squashVelocity = 5;
    }
    return 0;
  }

  draw(ctx: Ctx, cameraX: number) {
    const sprite = jellyFrame(this.skin % SKINS.length, this.glasses, this.facing, this.blink < 0);
    const s = Math.max(-0.45, Math.min(0.45, this.squash));
    const w = Math.round(sprite.width * this.scale * (1 + s));
    const h = Math.round(sprite.height * this.scale * (1 - s));
    ctx.drawImage(sprite, Math.round(this.x - cameraX - w / 2), Math.round(this.y - h + 1), w, h);
  }
}
