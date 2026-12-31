import { ZoneId } from './zones';

/** Everything in the realm that reacts to being poked. */
export const TOYS = [
  { id: 'slime', zone: 'arena', name: 'Fling the slime', hint: 'It follows you everywhere. Grab it and let go.' },
  { id: 'king', zone: 'arena', name: 'Greet Hong Ray', hint: 'That is me, floating beside my slimes.' },
  { id: 'gong', zone: 'arena', name: 'Ring the gong', hint: 'Left of the arena gate.' },
  { id: 'chest', zone: 'arena', name: 'Open the chest', hint: 'Right of the arena gate.' },
  { id: 'orb', zone: 'arena', name: 'Turn the sky', hint: 'The sun and moon can be pressed.' },
  { id: 'frog', zone: 'wilds', name: 'Bother the frog', hint: 'By the edge of the lake.' },
  { id: 'lake', zone: 'wilds', name: 'Splash the lake', hint: 'Aim for the water.' },
  { id: 'dish', zone: 'tower', name: 'Send a jamming signal', hint: 'The big dish on the tower. Watch the drones.' },
  { id: 'candles', zone: 'keep', name: 'Move the market', hint: 'The candlesticks on the exchange screen.' },
  { id: 'bell', zone: 'academy', name: 'Call the class in', hint: 'The school bell, high in its tower.' },
  { id: 'anvil', zone: 'forge', name: 'Strike the anvil', hint: 'Outside the forge door.' },
  { id: 'door', zone: 'village', name: 'Knock on a door', hint: 'Someone is home in the village.' },
  { id: 'portal', zone: 'frontier', name: 'Retune the portal', hint: 'Between the standing stones.' },
  { id: 'fire', zone: 'camp', name: 'Feed the campfire', hint: 'The very last stop.' },
] as const satisfies readonly { id: string; zone: ZoneId; name: string; hint: string }[];

export type ToyId = (typeof TOYS)[number]['id'];

/** Clickable areas, relative to the zone centre and the ground line. */
export const HITBOXES: Partial<Record<ToyId, { dx: number; dy: number; w: number; h: number }>> = {
  gong: { dx: -66, dy: -17, w: 34, h: 38 },
  chest: { dx: 66, dy: -10, w: 32, h: 26 },
  frog: { dx: -84, dy: -8, w: 28, h: 24 },
  lake: { dx: 2, dy: 7, w: 124, h: 22 },
  dish: { dx: 0, dy: -178, w: 46, h: 40 },
  candles: { dx: 0, dy: -66, w: 144, h: 66 },
  bell: { dx: 0, dy: -80, w: 26, h: 28 },
  anvil: { dx: -18, dy: -9, w: 32, h: 22 },
  portal: { dx: 0, dy: -44, w: 70, h: 88 },
  fire: { dx: 0, dy: -14, w: 40, h: 36 },
};

export const DOORS = [-98, -22, 62];
