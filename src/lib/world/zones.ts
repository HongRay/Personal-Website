/**
 * The realm is one long strip of pixel land. Every page section is staged in a
 * zone; scrolling walks the camera from zone to zone.
 */
export const ZONE_IDS = [
  'arena', 'wilds', 'tower', 'keep', 'academy', 'forge', 'village', 'frontier', 'camp',
] as const;

export type ZoneId = (typeof ZONE_IDS)[number];

export const ZONE_SPACING = 470;
const FIRST_ZONE_X = 360;
export const WORLD_WIDTH = FIRST_ZONE_X * 2 + ZONE_SPACING * (ZONE_IDS.length - 1);

export const ZONE_LABELS: Record<ZoneId, string> = {
  arena: 'The Arena',
  wilds: 'The Wilds',
  tower: 'Signal Tower',
  keep: 'Terminal Keep',
  academy: 'The Academy',
  forge: 'The Forge',
  village: 'Old Village',
  frontier: 'The Frontier',
  camp: 'Last Campfire',
};

export const zoneX = (zone: ZoneId) => FIRST_ZONE_X + ZONE_IDS.indexOf(zone) * ZONE_SPACING;

/** Position along the realm as a fractional zone index, used to blend skies. */
export const zoneIndexAt = (worldX: number) =>
  Math.min(ZONE_IDS.length - 1, Math.max(0, (worldX - FIRST_ZONE_X) / ZONE_SPACING));

/** Sky gradient stops: top, middle, horizon. */
export type Sky = readonly [string, string, string];

export const NIGHT_SKIES: Record<ZoneId, Sky> = {
  arena: ['#0a0d2c', '#29296b', '#a4527e'],
  wilds: ['#081130', '#17305f', '#4e74a8'],
  tower: ['#070b28', '#182863', '#3b67b0'],
  keep: ['#051726', '#0b3b4c', '#238178'],
  academy: ['#0c0e2e', '#2b2861', '#7352a0'],
  forge: ['#160a20', '#48203e', '#bd532f'],
  village: ['#0a0e2e', '#213069', '#5c69b2'],
  frontier: ['#090519', '#2b1159', '#8439c8'],
  camp: ['#0c1738', '#33497d', '#e8986c'],
};

export const DAY_SKIES: Record<ZoneId, Sky> = {
  arena: ['#2f6fcf', '#74b1ee', '#f9dcae'],
  wilds: ['#3c86d8', '#92c8ef', '#e3f2dc'],
  tower: ['#2f7fda', '#82c0f2', '#d8eefa'],
  keep: ['#2592a6', '#84d5c9', '#e3f5d2'],
  academy: ['#4e80da', '#abc6f3', '#f8e0d4'],
  forge: ['#c4623f', '#eb9d5f', '#fbd99c'],
  village: ['#3c86d8', '#9fcef2', '#f3e7c6'],
  frontier: ['#5a48ba', '#ab8de4', '#f8cae6'],
  camp: ['#cc6789', '#f09c80', '#fbdf9c'],
};
