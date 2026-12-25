import { academy } from './academy';
import { keep } from './keep';
import type { ZoneScene } from './scene';
import { tower } from './tower';

/** Zones whose artwork lives in a module of its own. */
export const SCENES: readonly ZoneScene[] = [tower, keep, academy];
