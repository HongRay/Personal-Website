import { WORLD_WIDTH, ZoneId, zoneX } from './zones';

/** A page section and the zone it is staged in. Offsets are document pixels. */
export interface StagedSection {
  zone: ZoneId;
  /** Where the landmark sits on screen: 0 is the left edge, 1 the right. */
  focus: number;
  top: number;
  height: number;
}

export interface CameraTarget {
  /** The place being visited, which sets the sky. */
  worldX: number;
  /** Left edge of the view. */
  left: number;
  /** Where the slimes gather, as a fraction of the screen. */
  party: number;
  zone: ZoneId;
  /** Where the current section wants its landmark on screen. */
  focus: number;
  /** How far the reader is through the current section, 0 to 1. */
  progress: number;
}

export const WIDE_SCREEN = 1024;
const TARGET_HEIGHT = 290;
const MIN_WIDTH = 190;

/** The realm is painted small and scaled up. Sizes are in realm pixels. */
export function realmSize(viewportWidth: number, viewportHeight: number) {
  const scale = Math.max(2, Math.round(Math.min(viewportHeight / TARGET_HEIGHT, viewportWidth / MIN_WIDTH)));
  return { scale, width: Math.ceil(viewportWidth / scale), height: Math.ceil(viewportHeight / scale) };
}

/** How far across a wide screen a side panel reaches. Mirrors .stage-panel in index.css, plus a small gap. */
export const panelEdge = (viewportWidth: number) => (Math.min(672, viewportWidth / 2) - 48 + 16) / viewportWidth;

/** The king stands this far to the right of the middle slime. */
export const KING_GAP = 43;
/** Realm pixels the group needs on either side of the middle slime. */
const ROOM_LEFT = 42;
const ROOM_RIGHT = KING_GAP + 18;

/** How far the camera travels either side of a landmark while its section is read, in realm pixels. */
const DRIFT = 65;
const DRIFT_NARROW = 80;
/** Space kept clear around the campfire, which ends up a drift to the left of centre. */
const FIRE_ROOM = 22;

/** Where the slimes start and finish their walk across a section, clear of the text. */
function walkAcross(zone: ZoneId, focus: number, viewportWidth: number, realmWidth: number): [number, number] {
  const between = (from: number, to: number): [number, number] => {
    const end = to - ROOM_RIGHT / realmWidth;
    return [Math.min(end, from + ROOM_LEFT / realmWidth), end];
  };
  // On phones the campfire is in the middle, so the slimes sit to one side of it.
  if (zone === 'camp') return realmWidth < 300 ? [0.8, 0.8] : between(0, 0.5 - (DRIFT + FIRE_ROOM) / realmWidth);
  if (viewportWidth < WIDE_SCREEN || zone === 'frontier') return between(0, 1);
  const edge = panelEdge(viewportWidth);
  // The next stop after the arena is far to the left, so they do not go all the way.
  if (zone === 'arena') return between(edge, 0.92);
  if (focus > 0.6) return between(edge, 1);
  if (focus < 0.4) return between(0, 1 - edge);
  // A centred panel covers the middle, so they keep to the right of it.
  const [, end] = between(0, 1);
  return [end - 0.05, end];
}

/** Share of the screen height, either side of a boundary, spent walking to the next zone. */
const HOLD = 0.55;
/** Every stretch of scrolling moves the camera at least this far. */
const MIN_STEP = 40;
/**
 * The characters cross to their next starting point while one text panel leaves and
 * the next arrives. Shares of the screen height, measured from the boundary.
 */
const CROSS_FROM = -0.6;
const CROSS_TO = 0;
/** With no panel coming they can take their time. */
const CROSS_TO_OPEN = 0.3;

interface Stop { eye: number; value: number }
interface Path { worldX: Stop[]; left: Stop[]; party: Stop[] }

/** Everything the camera and characters pass through, from the top of the page to the bottom. */
function pathThrough(sections: StagedSection[], viewportWidth: number, viewportHeight: number): Path {
  const { width } = realmSize(viewportWidth, viewportHeight);
  const drift = viewportWidth < WIDE_SCREEN ? DRIFT_NARROW : DRIFT;
  const path: Path = { worldX: [], left: [], party: [] };
  const add = (stops: Stop[], eye: number, value: number) => {
    if (!stops.length || eye > stops[stops.length - 1].eye + 1) stops.push({ eye, value });
  };

  sections.forEach((section, i) => {
    const { zone, focus, top, height } = section;
    // Neighbouring sections in one zone share its walk between them.
    let first = i;
    let last = i;
    while (sections[first - 1]?.zone === zone) first -= 1;
    while (sections[last + 1]?.zone === zone) last += 1;
    const count = last - first + 1;
    const bottom = top + height;
    const hold = Math.min(height * 0.34, viewportHeight * HOLD);
    const pageStart = top + viewportHeight / 2;
    const pageEnd = bottom - viewportHeight / 2;

    const pass = (eye: number, part: number) => {
      const worldX = zoneX(zone) + (part * 2 - 1) * drift * count;
      add(path.worldX, eye, worldX);
      add(path.left, eye, worldX - width * focus);
    };
    pass(i === 0 ? pageStart : i === first ? top + hold : top, (i - first) / count);
    pass(i === sections.length - 1 ? pageEnd : i === last ? bottom - hold : bottom, (i - first + 1) / count);

    const [walkFrom, walkTo] = walkAcross(zone, focus, viewportWidth, width);
    const arrival = zone === 'frontier' || zone === 'camp' ? CROSS_TO_OPEN : CROSS_TO;
    if (i === first) add(path.party, i === 0 ? pageStart : top + viewportHeight * arrival, walkFrom);
    if (i === last) add(path.party, i === sections.length - 1 ? pageEnd : bottom + viewportHeight * CROSS_FROM, walkTo);
  });

  // The world has edges. Keep inside them without two stops ending up in the same place.
  const { left } = path;
  const end = Math.max(0, WORLD_WIDTH - width);
  left.forEach((stop, i) => { stop.value = Math.max(i ? left[i - 1].value + MIN_STEP : 0, stop.value); });
  for (let i = left.length - 1; i >= 0; i--)
    left[i].value = Math.max(0, Math.min(i === left.length - 1 ? end : left[i + 1].value - MIN_STEP, left[i].value));
  return path;
}

/**
 * A smooth curve through the stops that never overshoots, and only comes to rest
 * where the path itself turns round (monotone cubic interpolation).
 */
function along(stops: Stop[], eye: number): number {
  const last = stops.length - 1;
  if (!last || eye <= stops[0].eye) return stops[0].value;
  if (eye >= stops[last].eye) return stops[last].value;
  const rate = (i: number) => (stops[i + 1].value - stops[i].value) / (stops[i + 1].eye - stops[i].eye);
  const slope = (i: number) => {
    if (i === 0) return rate(0);
    if (i === last) return rate(last - 1);
    const before = rate(i - 1);
    const after = rate(i);
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  };
  let i = 0;
  while (eye > stops[i + 1].eye) i += 1;
  const span = stops[i + 1].eye - stops[i].eye;
  const t = (eye - stops[i].eye) / span;
  const rest = 1 - t;
  return stops[i].value * (1 + 2 * t) * rest * rest + slope(i) * span * t * rest * rest
    + stops[i + 1].value * t * t * (3 - 2 * t) - slope(i + 1) * span * t * t * rest;
}

/** Maps a scroll position to a camera target. Pure, so it is easy to reason about. */
export function cameraFor(sections: StagedSection[], scrollY: number, viewportWidth: number, viewportHeight: number): CameraTarget {
  const eye = scrollY + viewportHeight / 2;
  const section = sections.find((s) => eye < s.top + s.height) ?? sections[sections.length - 1];
  const path = pathThrough(sections, viewportWidth, viewportHeight);
  return {
    worldX: along(path.worldX, eye),
    left: along(path.left, eye),
    party: along(path.party, eye),
    zone: section.zone,
    focus: section.focus,
    progress: Math.min(1, Math.max(0, (eye - section.top) / section.height)),
  };
}
