import { Ctx, rect } from './draw';

const GRAVITY = 760;
const REACH = 16;
const EDGE = 14;
const HOP_SECONDS = 0.4;
/** How quickly it changes its place on screen, in pixels a second. */
const STEP_SPEED = 80;

const SKINS = [
  ['#14356b', '#2563b8', '#3f8fe8', '#8cc8ff', '#e6f6ff'],
  ['#7a4308', '#c97a12', '#fabc2d', '#ffe07a', '#fff8dc'],
  ['#5a1a52', '#a63593', '#e561c6', '#ffa8e8', '#fff0fb'],
  ['#1c5230', '#2f8a48', '#58c662', '#a6ee94', '#f0ffe6'],
] as const;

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
    const [dark, shade, base, light, shine] = SKINS[this.skin % SKINS.length];
    const s = Math.max(-0.45, Math.min(0.45, this.squash));
    const w = Math.round(13 * this.scale * (1 + s));
    const h = Math.round(17 * this.scale * (1 - s));
    const cx = Math.round(this.x - cameraX);
    const bottom = Math.round(this.y);
    for (let row = 0; row < h; row++) {
      const t = (row + 0.5) / h;
      const half = Math.round(w * Math.min(1, Math.sqrt(1 - (1 - Math.min(1, t * 1.35)) ** 2)));
      const y = bottom - h + row;
      rect(ctx, cx - half - 1, y, half * 2 + 2, 1, dark);
      rect(ctx, cx - half, y, half * 2, 1, t > 0.72 ? shade : base);
      rect(ctx, cx - half, y, Math.max(1, Math.round(half * 0.5)), 1, t > 0.72 ? base : light);
    }
    rect(ctx, cx - w * 0.5, bottom - h * 0.82, 4 * this.scale, 2, shine);
    rect(ctx, cx - w, bottom, w * 2, 1, dark);

    const eye = Math.round(bottom - h * 0.48);
    const look = this.facing * 2;
    for (const side of [-1, 1]) {
      const ex = cx + look + side * 5 - 1;
      rect(ctx, ex, eye, 3, this.blink < 0 ? 1 : 4, '#10132e');
      if (this.blink >= 0) rect(ctx, ex, eye, 1, 1, '#ffffff');
      if (!this.glasses) continue;
      const frame = '#1d1f36';
      rect(ctx, ex - 2, eye - 2, 7, 1, frame);
      rect(ctx, ex - 2, eye + 5, 7, 1, frame);
      rect(ctx, ex - 2, eye - 2, 1, 8, frame);
      rect(ctx, ex + 4, eye - 2, 1, 8, frame);
    }
    if (this.glasses) rect(ctx, cx + look - 1, eye, 2, 1, '#1d1f36');
    rect(ctx, cx + look - 1, eye + 6, 3, 1, dark);
  }
}
