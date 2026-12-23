/**
 * Typed doorway to the vendored pixelfx library (MIT, see src/lib/pixelfx).
 * Only the effects listed here end up in the bundle.
 */
import { clearFrame, composite, createFrame, createFx } from '@/lib/pixelfx/core/fx.js';
import * as hitSpark from '@/lib/pixelfx/fx/impacts/hit-spark.js';
import * as torch from '@/lib/pixelfx/fx/fire/torch.js';
import * as campfire from '@/lib/pixelfx/fx/fire/campfire.js';
import * as meteor from '@/lib/pixelfx/fx/fire/meteor.js';
import * as chest from '@/lib/pixelfx/fx/pickups/chest-open.js';
import * as frog from '@/lib/pixelfx/fx/critters/frog.js';
import * as butterfly from '@/lib/pixelfx/fx/critters/butterfly.js';
import * as bird from '@/lib/pixelfx/fx/critters/bird.js';
import * as portal from '@/lib/pixelfx/fx/arcane/portal.js';
import * as manaBurst from '@/lib/pixelfx/fx/arcane/mana-burst.js';
import * as firework from '@/lib/pixelfx/fx/explosions/firework-burst.js';
import * as lightning from '@/lib/pixelfx/fx/lightning/lightning-strike.js';
import * as iceSpikes from '@/lib/pixelfx/fx/ice/ice-spikes.js';
import * as poof from '@/lib/pixelfx/fx/spawn/poof.js';
import * as splash from '@/lib/pixelfx/fx/water/splash.js';

const EFFECTS = {
  hitSpark, torch, campfire, meteor, chest, frog, butterfly, bird,
  portal, manaBurst, firework, lightning, iceSpikes, poof, splash,
};

export type EffectName = keyof typeof EFFECTS;

export interface EffectOptions {
  x: number;
  y: number;
  flip?: boolean;
  seed?: number;
  light?: number;
  palette?: readonly string[];
  [option: string]: unknown;
}

/** The part of a pixelfx instance the realm relies on. */
export interface Effect {
  readonly t: number;
  options: EffectOptions;
  update(dt: number): void;
  draw(frame: Frame, layer?: 'back' | 'front'): void;
  stop(): void;
  done(): boolean;
}

export interface Frame {
  w: number;
  h: number;
  ox: number;
  oy: number;
  color: Uint32Array;
  light: Uint32Array;
}

/** Unset options are dropped first: pixelfx would let an undefined palette replace its default. */
export const spawnEffect = (name: EffectName, options: EffectOptions) => {
  const given = Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined));
  return createFx(EFFECTS[name], given) as unknown as Effect;
};

/** Draws effects into one shared pixel buffer, then onto the scene. */
export class EffectLayer {
  private readonly frame: Frame;
  private readonly image: ImageData;
  private readonly canvas = document.createElement('canvas');
  private readonly ctx: CanvasRenderingContext2D;

  constructor(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d')!;
    this.image = this.ctx.createImageData(width, height);
    this.frame = createFrame(width, height) as Frame;
  }

  draw(target: CanvasRenderingContext2D, effects: Effect[], cameraX: number) {
    if (!effects.length) return;
    clearFrame(this.frame);
    this.frame.ox = cameraX;
    for (const effect of effects) effect.draw(this.frame);
    composite(this.frame, this.image.data, null);
    this.ctx.putImageData(this.image, 0, 0);
    target.drawImage(this.canvas, 0, 0);
  }
}

export const PALETTES = {
  fire: ['#4a1712', '#8a1f17', '#c9281f', '#f2561d', '#ff8a2a', '#ffc23d', '#ffe26b', '#fff3a6', '#ffffff'],
  spirit: ['#0c1430', '#162c5c', '#1f4f94', '#2f7fcc', '#58b4ec', '#9bdcff', '#d8f4ff', '#f4fcff', '#ffffff'],
  poison: ['#0d1a0c', '#173a14', '#265e18', '#3f8a1e', '#6cb82a', '#a8e04a', '#c8f46a', '#e0ff8a', '#ffffff'],
  arcane: ['#140a26', '#2b1252', '#481c88', '#6b2cc0', '#9a48ec', '#c684ff', '#ecc8ff', '#ffffff'],
  gold: ['#1e1206', '#4a2c08', '#86520c', '#c48412', '#f0b424', '#ffe066', '#fff6c4', '#ffffff'],
  mint: ['#04201c', '#08423a', '#0f6e5c', '#18a487', '#3fdcb4', '#90ffdc', '#d8fff2', '#ffffff'],
} as const;
