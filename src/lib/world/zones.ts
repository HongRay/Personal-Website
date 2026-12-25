/**
 * The realm is one long strip of pixel land. Every page section is staged in a
 * zone; scrolling walks the camera from zone to zone.
 */
export const ZONE_IDS = [
  'arena', 'wilds', 'tower', 'keep', 'academy', 'forge', 'village', 'frontier', 'camp',
] as const;

export type ZoneId = (typeof ZONE_IDS)[number];

/**
 * Where each zone stands. The gaps are wider where the text panel swaps from right
 * to left, because the landmark swaps too and the camera has less ground to cover.
 */
const ZONE_X: Record<ZoneId, number> = {
  arena: 360, wilds: 830, tower: 1470, keep: 1940, academy: 2620, forge: 3090, village: 3560, frontier: 4030, camp: 4500,
};
export const WORLD_WIDTH = ZONE_X.camp + 360;

export const ZONE_LABELS: Record<ZoneId, string> = {
  arena: 'The Arena',
  wilds: 'The Wilds',
  tower: 'Drone Watch',
  keep: 'Trading District',
  academy: 'The Schoolhouse',
  forge: 'The Forge',
  village: 'Old Village',
  frontier: 'The Frontier',
  camp: 'Last Campfire',
};

export const zoneX = (zone: ZoneId) => ZONE_X[zone];

/** Position along the realm as a fractional zone index, used to blend skies. */
export const zoneIndexAt = (worldX: number) => {
  const next = ZONE_IDS.findIndex((zone) => zoneX(zone) > worldX);
  if (next === 0) return 0;
  if (next < 0) return ZONE_IDS.length - 1;
  const from = zoneX(ZONE_IDS[next - 1]);
  return next - 1 + (worldX - from) / (zoneX(ZONE_IDS[next]) - from);
};

/** Sky gradient stops: top, middle, horizon. */
export type Sky = readonly [string, string, string];

export const NIGHT_SKIES: Record<ZoneId, Sky> = {
  arena: ['#0a0d2c', '#29296b', '#a4527e'],
  wilds: ['#081130', '#17305f', '#4e74a8'],
  tower: ['#050a28', '#112c74', '#2f83cc'],
  keep: ['#041420', '#083a47', '#1f8a78'],
  academy: ['#100d2e', '#35285f', '#94568f'],
  forge: ['#160a20', '#48203e', '#bd532f'],
  village: ['#0a0e2e', '#213069', '#5c69b2'],
  frontier: ['#090519', '#2b1159', '#8439c8'],
  camp: ['#0c1738', '#33497d', '#e8986c'],
};

export const DAY_SKIES: Record<ZoneId, Sky> = {
  arena: ['#2f6fcf', '#74b1ee', '#f9dcae'],
  wilds: ['#3c86d8', '#92c8ef', '#e3f2dc'],
  tower: ['#2273d8', '#70bdf4', '#cdf2fa'],
  keep: ['#1f8a9f', '#7acfc4', '#dcf3d2'],
  academy: ['#6590da', '#ebbdb6', '#fddd9e'],
  forge: ['#c4623f', '#eb9d5f', '#fbd99c'],
  village: ['#3c86d8', '#9fcef2', '#f3e7c6'],
  frontier: ['#5a48ba', '#ab8de4', '#f8cae6'],
  camp: ['#cc6789', '#f09c80', '#fbdf9c'],
};
