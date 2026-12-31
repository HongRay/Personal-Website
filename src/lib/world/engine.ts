import { lightRays, paintClouds, paintLight, paintMotes } from './atmosphere';
import { CameraTarget, KING_GAP, panelEdge, realmSize, WIDE_SCREEN } from './camera';
import { bayer, createSurface, Ctx, hash, hexToRgb, lerp, mixRgb, rect, rgbCss } from './draw';
import { Effect, EffectLayer, EffectName, EffectOptions, PALETTES, spawnEffect } from './effects';
import { buildLamps, LAKE_DEPTH, lakeHalfWidth, paintGarden, paintLandmarks } from './landmarks';
import { King, KING_HEIGHT } from './king';
import { SWORD_REACH } from './swords';
import { ARROW_HEIGHT, CLICK_LABEL, drawArrow, drawLabel, labelHeight, labelWidth } from './marker';
import { buildBackdrop, Layer, NEAR_PARALLAX } from './scenery';
import { SCENES } from './scenes';
import type { Lamp } from './scenes/kit';
import type { Candle, SceneFrame, ZoneScene } from './scenes/scene';
import { Slime } from './slime';
import { play, PlayOptions, playLoop, SoundName, stopLoop } from './sound';
import { drawBubble, LINES, ROYAL_REPLIES } from './speech';
import { SpellId } from './spells';
import { DOORS, HITBOXES, ToyId } from './toys';
import { DAY_SKIES, NIGHT_SKIES, WORLD_WIDTH, ZONE_IDS, zoneIndexAt, zoneX } from './zones';

interface EngineOptions {
  night: boolean;
  reducedMotion: boolean;
  onToy: (id: ToyId) => void;
  onToggleSky: () => void;
}

interface Ring { x: number; y: number; age: number; color: string }
interface Timer { at: number; run: () => void }

const FRAME = 1 / 30;
/** While the view is moving it is redrawn more often, to keep up with the page. */
const FRAME_MOVING = 1 / 60;
/** Seconds into each effect when its sound is due, read from the pixelfx sources. */
const FIREWORK_BURST = 0.42;
const METEOR_HIT = 0.62;
const LIGHTNING_HIT = 0.76;
const ICE_SHATTER = 1.42;
const SPLASH_HIT = 0.16;
const CHEST_COLLECT = 2.55;
const COMPANIONS = 3;
const MAX_SLIMES = 12;
const NIGHT_TINT = hexToRgb('#0b1238');
const PORTAL_PALETTES = [PALETTES.arcane, PALETTES.mint, PALETTES.gold, PALETTES.spirit];
const FIRE_PALETTES = [PALETTES.fire, PALETTES.spirit, PALETTES.poison];
const FIREWORKS = [
  ['#3d0a33', '#701560', '#b0228f', '#f53cd1', '#ff86e6', '#ffd2f6', '#ffffff'],
  ['#0a0f2e', '#172a78', '#2550d0', '#3f8cff', '#7cc8ff', '#c8f0ff', '#ffffff'],
  ['#1e1206', '#86520c', '#c48412', '#f0b424', '#ffe066', '#fff6c4', '#ffffff'],
  ['#04201c', '#0f6e5c', '#18a487', '#3fdcb4', '#90ffdc', '#d8fff2', '#ffffff'],
];

/**
 * Runs the pixel realm on one canvas. The scene is painted at a low resolution
 * and scaled up by CSS, so a frame stays cheap on any screen.
 */
const OFF_SCREEN = -999;
const ORB_REACH = 18;
/** CSS pixels per label pixel. */
const LABEL_SCALE = 2;
/** Where the sun or moon hangs in each zone, as a screen fraction, in a gap between panels and landmarks. */
const ORB_PATH = [0.94, 0.5, 0.5, 0.5, 0.5, 0.5, 0.06, 0.12, 0.12];
/** The site menu covers this many CSS pixels at the top. */
const MENU_HEIGHT = 60;
/** Scrolling back this far, in realm pixels, turns the parade round. Less is only a wobble. */
const TURN_AFTER = 6;
/** The king waits this long after a walk before he speaks. */
const CATCH_BREATH = 0.6;
/** The parade keeps marching this long after the last scroll. */
const STROLL_SECONDS = 0.35;

export class WorldEngine {
  private readonly ctx: Ctx;
  private width = 0;
  private height = 0;
  private scale = 3;
  private ground = 0;
  private rays!: Path2D;

  private layers: Layer[] = [];
  private landmarks!: HTMLCanvasElement;
  private lamps: Lamp[] = [];
  private scratch!: [HTMLCanvasElement, Ctx];
  private sky!: { canvas: HTMLCanvasElement; ctx: Ctx; image: ImageData; key: string };
  private effectLayer!: EffectLayer;

  private target: CameraTarget = { worldX: zoneX('arena'), left: 0, party: 0.5, focus: 0.5, zone: 'arena', progress: 0 };
  private worldX = this.target.worldX;
  private party = this.target.party;
  private left = 0;
  private pointer = { x: 0.5, sway: 0 };
  /** Where the mouse rests on the page, so the cursor stays right as the realm moves beneath it. */
  private mouse: { x: number; y: number } | null = null;

  private night: number;
  private nightTarget: number;
  private time = 0;
  private last = 0;
  private raf = 0;
  private awakeUntil = 0;
  private shake = 0;

  private effects: Effect[] = [];
  private timers: Timer[] = [];
  private rings: Ring[] = [];
  private torches: Effect[] = [];
  private props!: { chest: Effect; frog: Effect; portal: Effect; fire: Effect; butterflies: Effect[] };
  private chestOpen = false;
  private portalTune = 0;
  /** How far the portal has opened, 0 to 1. It grows as the frontier is read, and never shrinks back. */
  private portalOpen = 0.3;
  private fireTune = 0;
  private candles: Candle[] = Array.from({ length: 11 }, (_, i) => ({
    height: 10 + hash(i, 1, 40) * 34, body: 12 + hash(i, 2, 40) * 16, up: hash(i, 3, 40) > 0.4, kick: 0,
  }));
  private swing = { gong: 0, bell: 0, dish: 0, anvil: 0, candles: 0 };

  private slimes: Slime[] = [];
  private recruits = 0;
  private king!: King;
  private found: ReadonlySet<ToyId> = new Set();
  private speech = { text: '', until: 0, next: 0.6, line: 0 };
  private grabbed: { slime: Slime; x: number; y: number; vx: number; vy: number; at: number } | null = null;
  private weather: { kind: 'snow' | 'rain'; until: number } | null = null;
  private moonUntil = 0;
  private stroll = { direction: 1, until: 0, reversed: 0 };
  private walking = false;
  /** Camera position before the pointer sways it. */
  private track = 0;
  /** Where the parade has walked to in the world, and its smoothed speed in pixels a second. */
  private trail = 0;
  private pace = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    /** A finer layer on top, so labels can be smaller than the realm's own pixels. */
    private readonly labels: HTMLCanvasElement,
    private readonly options: EngineOptions,
  ) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.night = this.nightTarget = options.night ? 1 : 0;
    this.resize();
    // Everyone starts off screen, so they drop in once the camera is in place.
    this.slimes = Array.from({ length: COMPANIONS }, (_, i) => new Slime(OFF_SCREEN, 0, i, i === 0, i, true));
    this.king = new King(OFF_SCREEN);
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('touchstart', this.onTouchStart, { passive: false });
    this.wake(1.5);
    this.raf = requestAnimationFrame(this.tick);
  }

  destroy() {
    stopLoop();
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
  }

  // Controls used by React

  /** The king stops hinting at toys that have been found. */
  setFound(found: ReadonlySet<ToyId>) {
    this.found = found;
    this.wake(0.2);
  }

  setTarget(target: CameraTarget, jump = false) {
    if (target.zone !== this.target.zone) {
      this.speech = { text: '', until: 0, next: this.time + 1.4, line: 0 };
      this.wake(3);
    }
    const step = target.worldX - this.target.worldX;
    if (step) {
      this.stroll.until = this.time + STROLL_SECONDS;
      this.stroll.reversed = Math.sign(step) === this.stroll.direction ? 0 : this.stroll.reversed + Math.abs(step);
      if (this.stroll.reversed > TURN_AFTER) Object.assign(this.stroll, { direction: Math.sign(step), reversed: 0 });
    }
    this.target = target;
    if (jump || this.options.reducedMotion) {
      this.worldX = target.worldX;
      this.track = target.left;
      this.party = target.party;
    }
    this.wake(0.2);
  }

  setNight(night: boolean) {
    this.nightTarget = night ? 1 : 0;
    if (this.options.reducedMotion) this.night = this.nightTarget;
    this.wake(1);
  }

  cast(spell: SpellId) {
    this.castSpell(spell);
    this.wake(8);
  }

  poke(id: ToyId, worldX = zoneX(this.target.zone)) {
    this.wake(6);
    this.react(id, worldX);
    this.options.onToy(id);
  }

  // Setup

  private resize = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { scale, width, height } = realmSize(vw, vh);
    // Mobile browsers resize as their toolbar slides away; ignore those small steps.
    if (scale === this.scale && width === this.width && height <= this.height && this.height - height < 60) return;
    Object.assign(this, { scale, width, height });
    this.canvas.width = width;
    this.canvas.height = height;
    this.canvas.style.width = `${width * scale}px`;
    this.canvas.style.height = `${height * scale}px`;
    this.ctx.imageSmoothingEnabled = false;
    this.labels.width = Math.ceil(vw / LABEL_SCALE);
    this.labels.height = Math.ceil(vh / LABEL_SCALE);
    this.labels.style.width = `${this.labels.width * LABEL_SCALE}px`;
    this.labels.style.height = `${this.labels.height * LABEL_SCALE}px`;
    this.ground = height - Math.round(Math.max(44, 132 / scale));

    this.rays = lightRays(this.ground);
    this.layers = buildBackdrop(width, height, this.ground, WORLD_WIDTH - width);
    const [landmarks, ctx] = createSurface(WORLD_WIDTH, height);
    paintLandmarks(ctx, this.ground, height);
    this.landmarks = landmarks;
    this.lamps = buildLamps(this.ground);
    this.scratch = createSurface(width, height);
    const [skyCanvas, skyCtx] = createSurface(width, height);
    this.sky = { canvas: skyCanvas, ctx: skyCtx, image: skyCtx.createImageData(width, height), key: '' };
    this.effectLayer = new EffectLayer(width, height);
    this.placeProps();
    for (const slime of this.slimes) slime.y = Math.min(slime.y, this.ground);
    this.wake(0.5);
  };

  private placeProps() {
    const g = this.ground;
    const loop = (name: EffectName, x: number, y: number, extra: Partial<EffectOptions> = {}) =>
      spawnEffect(name, { x, y, ...extra });
    this.torches = [-1, 1].map((side) => loop('torch', zoneX('arena') + side * 22, g - 52, { seed: side + 2 }));
    this.chestOpen = false;
    this.props = {
      chest: loop('chest', zoneX('arena') + 66, g),
      frog: loop('frog', zoneX('wilds') - 84, g),
      portal: loop('portal', zoneX('frontier'), g - 6, { palette: PORTAL_PALETTES[this.portalTune] }),
      fire: loop('campfire', zoneX('camp'), g, { palette: FIRE_PALETTES[this.fireTune] }),
      butterflies: [
        loop('butterfly', zoneX('wilds') + 74, g - 46),
        loop('butterfly', zoneX('camp') - 96, g - 52, { palette: PALETTES.gold }),
      ],
    };
  }

  // Input

  private toWorld(clientX: number, clientY: number): [number, number] {
    return [clientX / this.scale + this.left, clientY / this.scale];
  }

  private orbPosition(): [number, number] {
    const index = zoneIndexAt(this.worldX);
    const travelled = index / (ZONE_IDS.length - 1);
    const from = Math.floor(index);
    const across = lerp(ORB_PATH[from], ORB_PATH[Math.min(from + 1, ORB_PATH.length - 1)], index - from);
    const x = Math.max(21, Math.min(this.width - 21, this.width * across));
    const y = Math.max(MENU_HEIGHT / this.scale + 21, 46 - Math.sin(travelled * Math.PI) * 6);
    return [x, y];
  }

  private toyAt(x: number, y: number): ToyId | null {
    const [orbX, orbY] = this.orbPosition();
    if (Math.hypot(x - this.left - orbX, y - orbY) < ORB_REACH) return 'orb';
    for (const door of DOORS)
      if (Math.abs(x - zoneX('village') - door) < 9 && y > this.ground - 24 && y < this.ground + 2) return 'door';
    for (const zone of ZONE_IDS) {
      if (Math.abs(x - zoneX(zone)) > 160) continue;
      for (const id of TOYS_BY_ZONE[zone] ?? []) {
        const box = HITBOXES[id]!;
        if (Math.abs(x - zoneX(zone) - box.dx) < box.w / 2 && Math.abs(y - this.ground - box.dy) < box.h / 2) return id;
      }
    }
    return null;
  }

  private onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const [x, y] = this.toWorld(event.clientX, event.clientY);
    const slime = [...this.slimes].reverse().find((s) => s.hit(x, y));
    if (slime) {
      slime.grab();
      this.grabbed = { slime, x, y, vx: 0, vy: 0, at: performance.now() };
      slime.drag(x, y);
      this.canvas.style.cursor = 'var(--cursor-grabbing)';
      // Keeps the fist while the slime is dragged over a panel.
      this.canvas.setPointerCapture(event.pointerId);
      this.wake(3);
      return;
    }
    const toy = this.king.hit(x, y, this.ground) ? 'king' : this.toyAt(x, y);
    if (toy) return this.poke(toy, x);
    this.spark(x, y);
    this.wake(1);
  };

  private onTouchStart = (event: TouchEvent) => {
    if (this.grabbed) event.preventDefault();
  };

  private onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') {
      this.pointer.x = event.clientX / window.innerWidth;
      this.mouse = { x: event.clientX, y: event.clientY };
    }
    const [x, y] = this.toWorld(event.clientX, event.clientY);
    if (this.grabbed) {
      const now = performance.now();
      const dt = Math.max(0.008, (now - this.grabbed.at) / 1000);
      const ease = 0.45;
      this.grabbed.vx += ((x - this.grabbed.x) / dt - this.grabbed.vx) * ease;
      this.grabbed.vy += ((y - this.grabbed.y) / dt - this.grabbed.vy) * ease;
      Object.assign(this.grabbed, { x, y, at: now });
      this.grabbed.slime.drag(x, Math.min(y, this.ground - 8));
      this.wake(3);
    } else {
      this.updateCursor();
    }
  };

  /** The sword means a click here only throws a spark. */
  private updateCursor() {
    if (this.grabbed || !this.mouse) return;
    const [x, y] = this.toWorld(this.mouse.x, this.mouse.y);
    const slime = this.slimes.some((s) => s.hit(x, y));
    const cursor = `var(--cursor-${slime ? 'grab' : this.king.hit(x, y, this.ground) || this.toyAt(x, y) ? 'hand' : 'sword'})`;
    if (this.canvas.style.cursor !== cursor) this.canvas.style.cursor = cursor;
  }

  private onPointerUp = () => {
    if (!this.grabbed) return;
    const { slime, vx, vy, at } = this.grabbed;
    const still = performance.now() - at > 90;
    slime.release(still ? 0 : vx * 0.9, still ? 0 : vy * 0.9);
    this.grabbed = null;
    this.updateCursor();
    this.poke('slime', slime.x);
  };

  // Reactions

  private after(delay: number, run: () => void) {
    this.timers.push({ at: this.time + delay, run });
  }

  /** Returns false when the realm is too busy to show another effect. */
  private add(name: EffectName, options: EffectOptions) {
    if (this.effects.length >= 14) return false;
    this.effects.push(spawnEffect(name, { seed: 1 + Math.floor(Math.random() * 60), ...options }));
    return true;
  }

  /** Plays a sound from where it happens on screen. Things out of view stay quiet. */
  private sound(name: SoundName, x = this.left + this.width / 2, options: PlayOptions = {}) {
    if (this.inView(x)) play(name, { pan: ((x - this.left) / this.width - 0.5) * 1.4, ...options });
  }

  /** Runs on the frame an effect reaches a moment, so its sound and picture land together. */
  private onBeat(moment: number, run: () => void) {
    this.after(moment - FRAME, run);
  }

  private spark(x: number, y: number) {
    this.add('hitSpark', { x, y, height: 0, aim: -1.2 + Math.random() * 0.8, flip: Math.random() > 0.5 });
    this.sound('spark', x);
  }

  /** Where the king stands, as a screen fraction. */
  private throne() {
    return this.party + KING_GAP / this.width;
  }

  /** The stretch of screen his speech may cover, clear of the text panels. */
  private speechRoom() {
    const screen = this.width * this.scale;
    if (screen < WIDE_SCREEN || Math.abs(this.target.focus - 0.5) < 0.15) return { from: 0.01, to: 0.99 };
    const edge = panelEdge(screen);
    return this.target.focus > 0.5 ? { from: edge, to: 0.99 } : { from: 0.01, to: 1 - edge };
  }

  private say(text: string) {
    this.speech.text = this.night < 0.5 ? text.replace('MOON', 'SUN') : text;
    this.speech.until = this.time + 4.5;
    this.speech.next = this.time + 7;
  }

  /** On phones and short screens the introduction covers the space over the characters until the page moves. */
  private introInTheWay() {
    return this.target.zone === 'arena' && (window.innerWidth < WIDE_SCREEN || window.innerHeight < 800)
      && window.scrollY < window.innerHeight * 0.2;
  }

  /** The king points out whatever is left to find nearby. */
  private updateSpeech() {
    // Panels sweep past while he walks, so he saves his breath until they settle.
    if (this.walking || this.introInTheWay()) {
      this.speech.until = Math.min(this.speech.until, this.time);
      this.speech.next = Math.max(this.speech.next, this.time + CATCH_BREATH);
      return;
    }
    if (this.time < this.speech.next) return;
    const lines = LINES[this.target.zone].filter((line) => !line.toy || !this.found.has(line.toy));
    if (!lines.length) {
      this.speech.next = this.time + 7;
      return;
    }
    this.say(lines[this.speech.line % lines.length].text);
    this.speech.line += 1;
    this.king.show('wave', 3);
  }

  private firework(x: number, y: number) {
    if (!this.add('firework', { x, y, palette: FIREWORKS[Math.floor(Math.random() * FIREWORKS.length)] })) return;
    this.sound('fireworkLaunch', x);
    this.onBeat(FIREWORK_BURST, () => this.sound('fireworkBang', x));
  }

  private hopAll(power: number) {
    for (const slime of this.slimes) if (!slime.held) slime.jump(power);
  }

  private addSlime(x: number, y = this.ground - 30, vy = -200) {
    if (this.slimes.length >= MAX_SLIMES) this.dismissSlime();
    const taken = new Set(this.slimes.map((slime) => slime.place));
    let place = 0;
    while (taken.has(place)) place += 1;
    const slime = new Slime(x, y, this.recruits++, false, place);
    slime.scale = 0.7;
    slime.vx = (Math.random() - 0.5) * 60;
    slime.vy = vy;
    this.slimes.push(slime);
  }

  /** The longest-serving recruit leaves in a puff. The three companions always stay. */
  private dismissSlime() {
    const index = this.slimes.findIndex((slime, i) => i >= COMPANIONS && !slime.held);
    if (index < 0) return;
    const [leaver] = this.slimes.splice(index, 1);
    this.add('poof', { x: leaver.x, y: leaver.y });
    this.sound('poof', leaver.x);
  }

  private toggleSky() {
    this.sound(this.nightTarget ? 'sunrise' : 'nightfall', this.left + this.orbPosition()[0]);
    this.options.onToggleSky();
  }

  private react(id: ToyId, x: number) {
    const g = this.ground;
    if (id !== 'king') this.king.show('cheer', 2.5);
    switch (id) {
      case 'king':
        this.king.show('wave', 3.5);
        this.say(ROYAL_REPLIES[Math.floor(Math.random() * ROYAL_REPLIES.length)]);
        this.hopAll(190);
        this.sound('fanfare', this.king.x);
        break;
      case 'slime':
        this.sound('slime', x);
        break;
      case 'gong':
        this.swing.gong = 1;
        this.shake = 0.35;
        this.rings.push({ x: zoneX('arena') - 66, y: g - 19, age: 0, color: '#ffe07a' });
        this.after(0.16, () => this.rings.push({ x: zoneX('arena') - 66, y: g - 19, age: 0, color: '#fabc2d' }));
        this.hopAll(260);
        this.sound('gong', zoneX('arena') - 66);
        break;
      case 'chest':
        if (this.chestOpen) break;
        this.chestOpen = true;
        this.sound('chestOpen', zoneX('arena') + 66);
        this.onBeat(CHEST_COLLECT, () => this.sound('chestCollect', zoneX('arena') + 66));
        break;
      case 'orb':
        this.toggleSky();
        break;
      case 'frog':
        this.add('poof', { x: zoneX('wilds') - 84, y: g });
        this.props.frog = spawnEffect('frog', {
          x: zoneX('wilds') - 84, y: g, flip: Math.random() > 0.5,
          palette: [undefined, PALETTES.gold, PALETTES.arcane, PALETTES.spirit][Math.floor(Math.random() * 4)],
        });
        this.sound('poof', zoneX('wilds') - 84, { volume: 0.6 });
        this.after(0.12, () => this.sound('frog', zoneX('wilds') - 84));
        break;
      case 'lake': {
        const at = Math.max(zoneX('wilds') - 40, Math.min(zoneX('wilds') + 44, x));
        this.add('splash', { x: at, y: g + 5 });
        this.onBeat(SPLASH_HIT, () => this.sound('splash', at));
        break;
      }
      case 'dish':
        // Scenes animate from this energy, so a reaction runs its course before the next.
        if (this.swing.dish > 0) break;
        this.swing.dish = 1;
        for (let i = 0; i < 4; i++) this.after(i * 0.16, () => {
          this.rings.push({ x: zoneX('tower'), y: g - 180, age: 0, color: '#8fd8ff' });
          this.sound('radarPing', zoneX('tower'), { rate: 1 + i * 0.06 });
        });
        // Four pings find the drones, then the jammer brings them down.
        this.after(0.3, () => this.sound('jammer', zoneX('tower')));
        break;
      case 'candles': {
        if (!this.swing.candles) this.swing.candles = 1;
        const near = Math.round((x - zoneX('keep')) / 13) + 5;
        this.candles.forEach((candle, i) => {
          const distance = Math.abs(i - near);
          if (distance > 3) return;
          this.after(distance * 0.06, () => {
            if (distance < 2) candle.up = !candle.up;
            candle.height = 8 + Math.random() * 38;
            candle.kick = 1;
            this.sound('ticker', zoneX('keep') + (i - 5) * 13, { rate: candle.up ? 1.2 : 0.8 });
          });
        });
        this.after(0.3, () => this.sound('marketBell', zoneX('keep')));
        break;
      }
      case 'bell':
        if (this.swing.bell > 0) break;
        this.swing.bell = 1;
        this.sound('schoolBell', zoneX('academy'));
        break;
      case 'anvil':
        this.swing.anvil = 1;
        this.add('hitSpark', { x: zoneX('forge') - 18, y: g - 17, height: 0, aim: -1.3 });
        this.sound('anvil', zoneX('forge') - 18);
        break;
      case 'door': {
        const door = DOORS.reduce((a, b) => (Math.abs(x - zoneX('village') - b) < Math.abs(x - zoneX('village') - a) ? b : a));
        this.add('poof', { x: zoneX('village') + door, y: g });
        this.addSlime(zoneX('village') + door, g - 8);
        this.sound('knock', zoneX('village') + door);
        this.after(0.3, () => this.sound('slimePop', zoneX('village') + door));
        break;
      }
      case 'portal':
        this.portalTune = (this.portalTune + 1) % PORTAL_PALETTES.length;
        this.props.portal.options.palette = PORTAL_PALETTES[this.portalTune];
        this.add('manaBurst', { x: zoneX('frontier'), y: g - 34, palette: PORTAL_PALETTES[this.portalTune] });
        this.sound('portal', zoneX('frontier'));
        this.sound('mana', zoneX('frontier'), { volume: 0.6 });
        break;
      case 'fire':
        this.fireTune = (this.fireTune + 1) % FIRE_PALETTES.length;
        this.props.fire = spawnEffect('campfire', { x: zoneX('camp'), y: g, palette: FIRE_PALETTES[this.fireTune] });
        this.sound('fireFlare', zoneX('camp'));
        this.firework(zoneX('camp') + (Math.random() - 0.5) * 80, g - 130);
        break;
    }
  }

  private castSpell(spell: SpellId) {
    const g = this.ground;
    const across = (t: number) => this.left + this.width * t;
    const anywhere = () => across(0.15 + Math.random() * 0.7);
    switch (spell) {
      case 'fireworks':
        for (let i = 0; i < 5; i++) this.after(i * 0.35, () => this.firework(anywhere(), g - 90 - Math.random() * 70));
        break;
      case 'meteor':
        for (let i = 0; i < 2; i++) this.after(i * 0.9, () => {
          const x = across(0.35 + i * 0.3);
          if (!this.add('meteor', { x, y: g })) return;
          this.sound('meteorFall', x);
          this.onBeat(METEOR_HIT, () => { this.shake = 0.5; this.hopAll(330); this.sound('meteorHit', x); });
        });
        break;
      case 'ice':
        this.add('iceSpikes', { x: across(0.5), y: g });
        this.add('iceSpikes', { x: across(0.5), y: g, flip: true });
        this.sound('iceGrow', across(0.5));
        this.onBeat(ICE_SHATTER, () => this.sound('iceShatter', across(0.5)));
        break;
      case 'lightning':
        for (let i = 0; i < 3; i++) this.after(i * 0.45, () => {
          const x = anywhere();
          if (!this.add('lightning', { x, y: g })) return;
          this.onBeat(LIGHTNING_HIT, () => { this.shake = 0.3; this.sound('thunder', x); });
        });
        break;
      case 'slimes':
        for (let i = 0; i < 6; i++) this.after(i * 0.15, () => {
          this.addSlime(across(0.12 + i * 0.15), -10, 0);
          this.sound('slimePop', across(0.12 + i * 0.15), { rate: 0.85 + i * 0.08 });
        });
        break;
      case 'giant':
        this.slimes[0].scale = this.slimes[0].scale > 2 ? 1 : 2.6;
        this.slimes[0].jump(260);
        this.add('poof', { x: this.slimes[0].x, y: this.slimes[0].y });
        this.sound(this.slimes[0].scale > 2 ? 'slimeGrow' : 'slimeShrink', this.slimes[0].x);
        break;
      case 'moon':
        this.moonUntil = this.time + 12;
        this.sound('lowGravity');
        this.hopAll(240);
        break;
      case 'snow':
      case 'rain':
        this.weather = { kind: spell, until: this.time + 12 };
        playLoop(spell, 12);
        this.wake(12);
        break;
      case 'nature':
        for (let i = 0; i < 5; i++) this.after(i * 0.2, () => {
          const effect = spawnEffect(i % 2 ? 'bird' : 'butterfly', { x: anywhere(), y: g - 40 - Math.random() * 90, seed: i + 1 });
          this.effects.push(effect);
          if (i % 2) this.sound('birds', effect.options.x, { rate: 1 + i * 0.04, volume: 1.2 - i * 0.2 });
          this.after(7, () => effect.stop());
        });
        break;
      case 'arcane':
        for (let i = 0; i < 3; i++)
          this.after(i * 0.3, () => {
            this.add('manaBurst', { x: across(0.25 + i * 0.25), y: g - 20, palette: PORTAL_PALETTES[i] });
            this.sound('mana', across(0.25 + i * 0.25), { rate: 1 + i * 0.12 });
          });
        break;
      case 'sky':
        this.toggleSky();
        break;
    }
  }

  // Loop

  /** With reduced motion the realm holds still unless something was asked of it. */
  private wake(seconds: number) {
    this.awakeUntil = Math.max(this.awakeUntil, performance.now() + seconds * 1000);
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    if (this.options.reducedMotion && now > this.awakeUntil) return;
    const elapsed = (now - this.last) / 1000;
    // The slack lets screens that refresh a little faster than 60 Hz use every frame.
    if (elapsed < (this.isMoving() ? FRAME_MOVING * 0.75 : FRAME * 0.9)) return;
    this.last = now;
    this.update(Math.min(0.05, elapsed));
    this.updateCursor();
    this.render();
  };

  private isMoving() {
    return !!this.grabbed || this.time < this.stroll.until || Math.abs(this.target.left - this.track) > 0.5;
  }

  private update(dt: number) {
    this.time += dt;
    const due = this.timers.filter((timer) => timer.at <= this.time);
    this.timers = this.timers.filter((timer) => timer.at > this.time);
    for (const timer of due) timer.run();

    const follow = 1 - Math.exp(-dt * 9);
    this.worldX += (this.target.worldX - this.worldX) * follow;
    this.track += (this.target.left - this.track) * follow;
    this.party += (this.target.party - this.party) * follow;
    this.pointer.sway += ((this.options.reducedMotion ? 0 : this.pointer.x - 0.5) * 12 - this.pointer.sway) * dt * 4;
    const edge = WORLD_WIDTH - this.width;
    this.left = Math.max(0, Math.min(edge, Math.round(this.track) + Math.round(this.pointer.sway)));
    const trail = this.track + this.width * this.party;
    const travelled = trail - this.trail;
    this.trail = trail;
    this.pace += (travelled / dt - this.pace) * (1 - Math.exp(-dt * 10));
    this.night += Math.max(-dt * 1.6, Math.min(dt * 1.6, this.nightTarget - this.night));
    this.shake = this.options.reducedMotion ? 0 : Math.max(0, this.shake - dt);
    for (const key of Object.keys(this.swing) as (keyof typeof this.swing)[])
      this.swing[key] = Math.max(0, this.swing[key] - dt * 0.55);
    for (const candle of this.candles) candle.kick = Math.max(0, candle.kick - dt * 2.5);
    for (const ring of this.rings) ring.age += dt;
    this.rings = this.rings.filter((ring) => ring.age < 1.3);

    for (const effect of [...this.effects, ...this.visibleProps()]) effect.update(dt);
    this.effects = this.effects.filter((effect) => !effect.done());
    if (this.chestOpen) {
      this.props.chest.update(dt);
      if (this.props.chest.done()) {
        this.chestOpen = false;
        this.props.chest = spawnEffect('chest', { x: zoneX('arena') + 66, y: this.ground });
        this.add('poof', { x: zoneX('arena') + 66, y: this.ground });
        this.sound('poof', zoneX('arena') + 66);
      }
    }

    // The signal tower broadcasts faster the further the reader gets.
    if (this.target.zone === 'tower' && !this.options.reducedMotion && Math.random() < dt * (0.5 + this.target.progress * 2.2))
      this.rings.push({ x: zoneX('tower'), y: this.ground - 180, age: 0, color: '#8fd8ff' });

    const right = this.left + this.width;
    const gravity = this.time < this.moonUntil ? 0.22 : 1;
    const gather = this.left + this.width * this.party;
    this.walking = Math.abs(this.pace) > 3 || this.time < this.stroll.until;
    this.updateSpeech();
    // They always face the way the reader is heading.
    const stroll = this.walking ? this.stroll.direction : 0;
    // The parade is carried along by the scroll, legs and hops included, so it never falls behind.
    this.king.x += travelled;
    for (const slime of this.slimes) slime.x += travelled;
    // The king keeps his place beside the slimes, and wanders after his leader when it strays.
    const stray = Math.max(-40, Math.min(40, this.slimes[0].x - gather));
    const throne = this.left + this.width * this.throne();
    if (this.options.reducedMotion) this.king.settle(throne);
    else this.king.update(dt, throne + (Math.abs(stray) < 30 ? 0 : stray), stroll, Math.abs(this.pace), this.left, right);
    // A bigger crowd stands closer together, and shifts over so everyone fits on screen.
    const spacing = Math.min(22, (this.width * 0.9) / this.slimes.length);
    const span = Math.ceil((this.slimes.length - 1) / 2) * spacing + 14;
    const middle = Math.max(this.left + span, Math.min(right - span, gather));
    this.slimes.forEach((slime) => {
      const home = middle + (slime.place % 2 ? -1 : 1) * Math.ceil(slime.place / 2) * spacing;
      if (this.options.reducedMotion) slime.settle(home, this.ground);
      const impact = slime.update(dt, this.ground, this.left, right, home, stroll, Math.abs(this.pace), gravity);
      if (impact > 380) {
        this.add('poof', { x: slime.x, y: this.ground });
        this.sound('slimeLand', slime.x, { rate: 1.15 - slime.scale * 0.17 });
      } else if (impact > 200 && slime.scale > 2) this.sound('slimeLand', slime.x, { rate: 0.7, volume: 0.8 });
    });
  }

  private inView(x: number, margin = 110) {
    return x > this.left - margin && x < this.left + this.width + margin;
  }

  private visibleProps(): Effect[] {
    const { frog, portal, fire, butterflies } = this.props;
    const { zone, progress } = this.target;
    const open = zone === 'camp' ? 1 : zone === 'frontier' ? Math.min(1, 0.25 + progress * 1.1) : 0;
    this.portalOpen = Math.max(this.portalOpen, open);
    portal.options.width = 9 + this.portalOpen * 17;
    portal.options.height = 15 + this.portalOpen * 25;
    return [...this.torches, frog, portal, fire, ...butterflies].filter((effect) => this.inView(effect.options.x));
  }

  // Painting

  private render() {
    const { ctx, width, height } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const horizon = this.paintSky();
    if (this.shake > 0) ctx.translate(0, Math.round((Math.random() - 0.5) * this.shake * 14));

    for (const layer of this.layers) {
      if (layer.parallax === NEAR_PARALLAX) {
        const [cx, cy] = this.orbPosition();
        paintLight(ctx, this.rays, Math.round(cx), Math.round(cy), this.ground, this.night);
      }
      const haze = lerp(layer.haze.day, layer.haze.night, this.night);
      this.paintTinted(layer.canvas, Math.round(this.left * layer.parallax), mixRgb(horizon, NIGHT_TINT, this.night * 0.8), haze);
    }
    paintMotes(ctx, this.left, this.ground, this.options.reducedMotion ? 0 : this.time, this.night);
    this.paintScenes('paintBehind');
    this.paintTinted(this.landmarks, this.left, mixRgb(horizon, NIGHT_TINT, 0.93), this.night * 0.53);

    paintGarden(ctx, this.left, this.ground, this.options.reducedMotion ? 0 : this.time, this.night);
    this.paintWater();
    if (this.night > 0) {
      for (const { options } of this.torches) {
        if (this.inView(options.x, 42))
          this.glow(options.x - this.left, this.ground - 65, 42, '#ff8333', this.night * 0.28);
      }
    }
    this.paintLamps();
    this.paintToys();
    this.paintScenes('paintFront');
    this.effectLayer.draw(
      ctx,
      [...this.visibleProps(), ...(this.inView(zoneX('arena') + 66) ? [this.props.chest] : []), ...this.effects],
      this.left,
    );
    this.paintRings();
    this.king.draw(ctx, this.left, this.ground);
    for (const slime of this.slimes) slime.draw(ctx, this.left);
    this.paintWeather(width, height);
    let bubble: ReturnType<typeof drawBubble> | undefined;
    if (this.time < this.speech.until) {
      const { from, to } = this.speechRoom();
      bubble = drawBubble(ctx, this.speech.text, Math.round(this.king.x - this.left), this.king.top(this.ground) - 2, width * from, width * to);
    }
    this.paintMarkers(bubble);
  }

  /** A bouncing, labelled arrow over everything that reacts to a click. */
  private paintMarkers(bubble?: ReturnType<typeof drawBubble>) {
    const labelCtx = this.labels.getContext('2d')!;
    labelCtx.clearRect(0, 0, this.labels.width, this.labels.height);
    const spots: { x: number; top: number; bottom: number; text?: string }[] = [];
    const [orbX, orbY] = this.orbPosition();
    spots.push({ x: orbX, top: orbY - ORB_REACH, bottom: orbY + ORB_REACH, text: `CLICK ME FOR\n${this.nightTarget ? 'LIGHT' : 'DARK'} MODE` });
    for (const zone of ZONE_IDS) {
      if (!this.inView(zoneX(zone))) continue;
      for (const id of TOYS_BY_ZONE[zone] ?? []) {
        const box = HITBOXES[id]!;
        const y = this.ground + box.dy;
        spots.push({ x: zoneX(zone) + box.dx - this.left, top: y - box.h / 2, bottom: y + box.h / 2 });
      }
    }
    if (this.inView(zoneX('village')))
      for (const door of DOORS) spots.push({ x: zoneX('village') + door - this.left, top: this.ground - 24, bottom: this.ground });
    const leader = this.slimes[0];
    if (!leader.held && !this.walking && !this.introInTheWay()) spots.push({ x: leader.x - this.left, top: this.ground - 26 * leader.scale, bottom: this.ground, text: 'DRAG AND THROW\nME AROUND' });
    // His speech bubble takes the same spot, so he shows one or the other.
    if (this.time > this.speech.until && !this.walking && !this.introInTheWay()) spots.push({ x: this.king.x - this.left, top: this.king.top(this.ground) - 2, bottom: this.ground });

    const menu = MENU_HEIGHT / this.scale;
    const bounce = Math.round(Math.sin(this.time * 5) * 2);
    // Label pixels are finer than the realm's: k converts realm pixels to label pixels.
    const k = this.scale / LABEL_SCALE;
    // Keep arrows and their labels clear of his head, even over a toy.
    const placed = [{ x: this.king.x - this.left, y: this.king.top(this.ground) - 2, width: SWORD_REACH * 2, height: KING_HEIGHT }];
    for (const { x, top, bottom, text = CLICK_LABEL } of spots) {
      if (x < -8 || x > this.width + 8) continue;
      const words = (labelHeight(text) + 1) / k;
      const height = ARROW_HEIGHT + words;
      // Too close to the menu to fit above, so it points up from below instead.
      const flipped = top - height - 4 < menu;
      const width = labelWidth(text) / k;
      const labelX = Math.max(width / 2 + 2, Math.min(this.width - width / 2 - 2, x));
      let y = flipped ? bottom + 4 : top - height - 2;
      const step = flipped ? 1 : -1;
      while (placed.some((other) => Math.abs(other.x - labelX) < (other.width + width) / 2 + 2 && y < other.y + other.height && other.y < y + height)) y += step;
      // Hide the whole prompt while the bubble covers it, including its arrow.
      if (bubble && labelX + width / 2 > bubble.left && labelX - width / 2 < bubble.left + bubble.width
        && y + height + 2 > bubble.top && y - 2 < bubble.top + bubble.height + 5) continue;
      placed.push({ x: labelX, y, width, height });
      const arrowTop = Math.round(flipped ? y : y + words) + bounce;
      drawArrow(this.ctx, Math.round(x), arrowTop, flipped);
      drawLabel(labelCtx, text, labelX * k, (flipped ? arrowTop + ARROW_HEIGHT : arrowTop) * k + (flipped ? 1 : -labelHeight(text) - 1));
    }
  }

  private paintTinted(source: HTMLCanvasElement, offset: number, color: number[], alpha: number) {
    const [canvas, ctx] = this.scratch;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.drawImage(source, offset, 0, this.width, this.height, 0, 0, this.width, this.height);
    if (alpha > 0.01) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = rgbCss(color, alpha);
      ctx.fillRect(0, 0, this.width, this.height);
    }
    this.ctx.drawImage(canvas, 0, 0);
  }

  /** Returns the horizon colour so the other layers can share the same air. */
  private paintSky(): number[] {
    const { ctx, width, height, night } = this;
    const at = zoneIndexAt(this.worldX);
    const i = Math.min(ZONE_IDS.length - 2, Math.floor(at));
    const t = at - i;
    const stops = [0, 1, 2].map((stop) => {
      const blend = (skies: typeof DAY_SKIES) =>
        mixRgb(hexToRgb(skies[ZONE_IDS[i]][stop]), hexToRgb(skies[ZONE_IDS[i + 1]][stop]), t);
      return mixRgb(blend(DAY_SKIES), blend(NIGHT_SKIES), night);
    });

    const key = `${at.toFixed(2)}|${night.toFixed(2)}`;
    if (key !== this.sky.key) {
      this.sky.key = key;
      const pixels = new Uint32Array(this.sky.image.data.buffer);
      const bands = 24;
      const colors = Array.from({ length: bands + 1 }, (_, b) => {
        const u = b / bands;
        const c = u < 0.55 ? mixRgb(stops[0], stops[1], u / 0.55) : mixRgb(stops[1], stops[2], (u - 0.55) / 0.45);
        return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
      });
      for (let y = 0; y < height; y++) {
        const u = Math.min(1, y / this.ground) * bands;
        const band = Math.min(bands - 1, Math.floor(u));
        for (let x = 0; x < width; x++) pixels[y * width + x] = colors[u - band > bayer(x, y) ? band + 1 : band];
      }
      this.sky.ctx.putImageData(this.sky.image, 0, 0);
    }
    ctx.drawImage(this.sky.canvas, 0, 0);

    if (night > 0.05) {
      for (let s = 0; s < 90; s++) {
        const x = Math.floor((hash(s, 1, 60) * width * 1.4 - this.left * 0.03) % (width * 1.4) + width * 1.4) % Math.ceil(width * 1.4);
        const y = Math.floor(hash(s, 2, 60) ** 1.5 * this.ground * 0.75);
        const twinkle = 0.45 + 0.55 * Math.sin(this.time * (0.6 + hash(s, 3, 60) * 2) + s);
        ctx.globalAlpha = Math.max(0, night * twinkle);
        rect(ctx, x, y, 1, 1, s % 7 ? '#dfe6ff' : '#ffe9a8');
        if (s % 23 === 0) { rect(ctx, x - 1, y, 3, 1, '#dfe6ff'); rect(ctx, x, y - 1, 1, 3, '#dfe6ff'); }
      }
      ctx.globalAlpha = 1;
    }
    paintClouds(ctx, width, this.ground, this.time, this.left, stops[1], night);
    this.paintOrb();
    return stops[2];
  }

  private paintOrb() {
    const [cx, cy] = this.orbPosition().map(Math.round);
    const moon = this.night > 0.5;
    this.glow(cx, cy, 36, moon ? '#88acff' : '#ffe279', 0.24);
    const disc = (x: number, y: number, radius: number, color: string) => {
      for (let row = -radius; row < radius; row++) {
        const half = Math.round(Math.sqrt(radius ** 2 - (row + 0.5) ** 2));
        rect(this.ctx, x - half, y + row, half * 2, 1, color);
      }
    };
    disc(cx, cy, 13, moon ? '#92aedf' : '#ffae37');
    disc(cx, cy - 1, 12, moon ? '#e4f5ff' : '#ffde61');
    disc(cx, cy - 2, 10, moon ? '#f3f9ff' : '#fff7bc');
    if (moon) {
      for (const [dx, dy, r] of [[-6, 4, 3], [-3, 7, 1], [5, -6, 2], [7, -2, 1]])
        disc(cx + dx, cy + dy, r, '#c8ddf7');
    } else {
      for (let i = 0; i < 8; i++) {
        const dx = Math.cos(i * Math.PI / 4);
        const dy = Math.sin(i * Math.PI / 4);
        for (let s = 16; s < 20; s++)
          rect(this.ctx, cx + dx * s - 1, cy + dy * s - 1, s < 19 ? 2 : 1, s < 19 ? 2 : 1, '#ffed94');
      }
    }
  }

  /** A stepped halo, so light keeps the same chunky edge as the art. */
  private glow(x: number, y: number, radius: number, color: string, strength: number) {
    const { ctx } = this;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = color;
    ctx.globalAlpha = strength / 4;
    for (let step = 1; step <= 4; step++) {
      const r = (radius * step) / 4;
      for (let row = -r; row < r; row += 2) {
        const s = Math.round(Math.sqrt(Math.max(0, r * r - row * row)) / 2) * 2;
        ctx.fillRect(Math.round(x - s), Math.round(y + row), s * 2, 2);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  private paintWater() {
    const x = zoneX('wilds') - this.left;
    if (!this.inView(zoneX('wilds'))) return;
    for (let row = 0; row < LAKE_DEPTH - 1; row++) {
      const half = lakeHalfWidth(row);
      rect(this.ctx, x - half, this.ground + row, half * 2, 1, ['#58b4ec', '#3a94d8', '#2b7cc2', '#2369ab', '#1d5792'][Math.min(4, row >> 2)]);
      for (let i = 0; i < 5; i++) {
        const w = 5 + hash(i, row, 80) * 12;
        const travel = (hash(row, i, 81) * 120 + this.time * (5 + row * 0.5) * (row % 2 ? 1 : -1)) % 110;
        const wx = ((travel + 110) % 110) - 55;
        if (row % 3 === 0 && Math.abs(wx + w / 2) + w / 2 < half - 2) rect(this.ctx, x + wx, this.ground + row, w, 1, '#a9e2ff');
      }
    }
    // A kayak, because the lake deserves one.
    const bob = Math.round(Math.sin(this.time * 1.4));
    const kx = Math.round(x + 14 + Math.sin(this.time * 0.25) * 10);
    const ky = this.ground + 1 + bob;
    rect(this.ctx, kx - 16, ky, 32, 3, '#e8643a');
    rect(this.ctx, kx - 13, ky + 3, 26, 2, '#a83a22');
    rect(this.ctx, kx - 19, ky - 1, 5, 2, '#e8643a');
    rect(this.ctx, kx + 14, ky - 1, 5, 2, '#e8643a');
    rect(this.ctx, kx - 4, ky, 8, 1, '#3a1410');
    for (let i = -9; i <= 9; i++) rect(this.ctx, kx + i, ky - 3 - Math.round(i * 0.45), 1, 1, '#ffe07a');
  }

  private paintLamps() {
    const { zone, progress } = this.target;
    const current = ZONE_IDS.indexOf(zone);
    for (const lamp of this.lamps) {
      if (!this.inView(lamp.x, 40)) continue;
      const lampZone = ZONE_IDS.indexOf(lamp.zone);
      if (lampZone > current || (lampZone === current && progress < lamp.at)) continue;
      const x = Math.round(lamp.x - this.left);
      const flicker = 0.85 + 0.15 * Math.sin(this.time * 5 + lamp.x);
      this.glow(x + lamp.w / 2, lamp.y + lamp.h / 2, lamp.w + 13, lamp.color, (0.16 + this.night * 0.3) * flicker);
      rect(this.ctx, x, lamp.y, lamp.w, lamp.h, lamp.color);
      if (lamp.w > 4 && lamp.w < 12) {
        rect(this.ctx, x + lamp.w / 2, lamp.y, 1, lamp.h, '#8a5932');
        rect(this.ctx, x, lamp.y + lamp.h / 2, lamp.w, 1, '#8a5932');
      }
    }
  }

  /** The moving parts of zones that have a scene module. */
  private paintScenes(part: 'paintBehind' | 'paintFront') {
    for (const scene of SCENES) if (scene[part] && this.inView(zoneX(scene.zone), 260)) scene[part]!(this.sceneFrame(scene));
  }

  private sceneFrame({ zone }: ZoneScene): SceneFrame {
    const active = this.target.zone === zone;
    const middle = this.width / 2;
    return {
      ctx: this.ctx, g: this.ground, width: this.width, height: this.height, time: this.time, night: this.night,
      x: Math.round(zoneX(zone) - this.left),
      backdropX: Math.round((zoneX(zone) - middle) * NEAR_PARALLAX + middle) - Math.round(this.left * NEAR_PARALLAX),
      progress: active ? this.target.progress : 1,
      active,
      reducedMotion: this.options.reducedMotion,
      swing: this.swing,
      candles: this.candles,
      glow: (x, y, radius, color, strength) => this.glow(x, y, radius, color, strength),
    };
  }

  private paintToys() {
    const { ctx, ground: g, swing } = this;
    const at = (zone: (typeof ZONE_IDS)[number], dx = 0) => Math.round(zoneX(zone) + dx - this.left);
    const wobble = (energy: number, speed: number) => Math.sin(this.time * speed) * energy;

    if (this.inView(zoneX('arena'))) {
      const x = at('arena', -66);
      const sway = Math.round(wobble(swing.gong, 22) * 4);
      for (const side of [-15, 13]) rect(ctx, x + side, g - 38, 3, 38, '#8a2f2b');
      rect(ctx, x - 19, g - 40, 38, 3, '#b5443a');
      rect(ctx, x - 19, g - 40, 38, 1, '#e57a5a');
      for (let y = -11; y <= 11; y++) {
        const s = Math.round(Math.sqrt(121 - y * y));
        rect(ctx, x - s + sway, g - 20 + y, s * 2, 1, Math.abs(y) > 8 ? '#a8680f' : '#d8a428');
        if (Math.abs(y) < 9) rect(ctx, x - s + 2 + sway, g - 20 + y, s, 1, '#f0c43c');
      }
      rect(ctx, x - 4 + sway, g - 24, 8, 8, swing.gong > 0.5 ? '#ffffff' : '#fff0a0');
      rect(ctx, x - 8, g - 37, 1, 6, '#d8c8a8');
      rect(ctx, x + 7, g - 37, 1, 6, '#d8c8a8');
    }

    if (this.inView(zoneX('forge'))) {
      const x = at('forge', -18);
      const dip = swing.anvil > 0.85 ? 1 : 0;
      rect(ctx, x - 14, g - 17 + dip, 26, 5, '#8590a8');
      rect(ctx, x - 14, g - 17 + dip, 26, 1, '#e4ebf6');
      rect(ctx, x + 10, g - 16 + dip, 6, 3, '#6b758c');
      rect(ctx, x - 6, g - 12 + dip, 12, 5, '#555e74');
      rect(ctx, x - 10, g - 7, 20, 7, '#434a5e');
      rect(ctx, x - 10, g - 7, 20, 1, '#8590a8');
      if (swing.anvil > 0.4) this.glow(x, g - 17, 18, '#ff8a2a', swing.anvil * 0.4);
    }
  }

  private paintRings() {
    for (const ring of this.rings) {
      const r = 8 + ring.age * 90;
      this.ctx.globalAlpha = Math.max(0, 1 - ring.age / 1.3) * 0.8;
      this.ctx.fillStyle = ring.color;
      const steps = Math.ceil(r * 3);
      for (let i = 0; i < steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        this.ctx.fillRect(Math.round(ring.x - this.left + Math.cos(angle) * r), Math.round(ring.y + Math.sin(angle) * r), 2, 2);
      }
    }
    this.ctx.globalAlpha = 1;
  }

  private paintWeather(width: number, height: number) {
    if (!this.weather) return;
    const left = this.weather.until - this.time;
    if (left <= 0) {
      this.weather = null;
      return;
    }
    const count = Math.round(130 * Math.min(1, left / 2, (12 - left) / 1.5));
    const snow = this.weather.kind === 'snow';
    for (let i = 0; i < count; i++) {
      const speed = snow ? 26 + hash(i, 1, 90) * 30 : 260 + hash(i, 1, 90) * 130;
      const y = (hash(i, 2, 90) * height + this.time * speed) % height;
      const x = (hash(i, 3, 90) * width + (snow ? Math.sin(this.time + i) * 9 : -y * 0.18) + width) % width;
      if (snow) rect(this.ctx, x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#f4f8ff');
      else rect(this.ctx, x, y, 1, 6, '#9fd4ff');
    }
  }
}

const TOYS_BY_ZONE: Partial<Record<(typeof ZONE_IDS)[number], ToyId[]>> = {
  arena: ['gong', 'chest'],
  wilds: ['frog', 'lake'],
  tower: ['dish'],
  keep: ['candles'],
  academy: ['bell'],
  forge: ['anvil'],
  frontier: ['portal'],
  camp: ['fire'],
};
