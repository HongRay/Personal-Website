import type { Ctx } from '../draw';
import type { ZoneId } from '../zones';
import type { Lamp } from './kit';

export interface Candle { height: number; body: number; up: boolean; kick: number }

/** What a scene needs to paint its moving parts. Coordinates are screen pixels of the realm. */
export interface SceneFrame {
  ctx: Ctx;
  /** Screen x of the zone centre on the landmark layer. */
  x: number;
  /** Screen x of the zone centre on the slower backdrop layer. */
  backdropX: number;
  /** Ground line. */
  g: number;
  width: number;
  height: number;
  time: number;
  /** 0 by day, 1 at night, in between while it turns. */
  night: number;
  /** How far the reader is through this section, 0 to 1. It is 1 once they are elsewhere. */
  progress: number;
  /** Whether the reader is in this section now. */
  active: boolean;
  reducedMotion: boolean;
  /** Energy left from the last poke of each toy, 1 fading to 0. */
  swing: { dish: number; candles: number; bell: number };
  candles: readonly Candle[];
  /** A stepped additive halo. */
  glow(x: number, y: number, radius: number, color: string, strength: number): void;
}

/** One zone's artwork. Static parts are painted once; live parts every frame. */
export interface ZoneScene {
  zone: ZoneId;
  /** Static scenery on the 0.58 parallax layer. Stay within BACKDROP_REACH of cx; no trees grow there. */
  paintBackdrop?(ctx: Ctx, cx: number, g: number): void;
  /** Static landmark, in world coordinates. */
  paintLandmark(ctx: Ctx, g: number): void;
  lamps(g: number): Lamp[];
  /** Live, in front of the backdrop and behind the landmark. */
  paintBehind?(frame: SceneFrame): void;
  /** Live, in front of the landmark and behind the slimes. */
  paintFront?(frame: SceneFrame): void;
}

/** Half the width a scene may fill on the backdrop layer. */
export const BACKDROP_REACH = 132;
