import { SWORD_REACH } from './swords';
import { WORLD_WIDTH, ZoneId, zoneX } from './zones';

/** A page section and the zone it is staged in. Offsets are document pixels. */
export interface StagedSection {
  zone: ZoneId;
  /** Where the landmark sits on screen: 0 is the left edge, 1 the right. */
  focus: number;
  top: number;
  height: number;
  /** Phones: screen heights of open scenery before the section's card. */
  gapBefore?: number;
  /** Phones: the open scenery comes at the section's end. */
  gapAfter?: boolean;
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
export const panelEdge = (viewportWidth: number) =>
  (Math.min(672, viewportWidth / 2) - (viewportWidth < 1600 ? 80 : 48) + 16) / viewportWidth;

/** The king stands this far to the right of the middle slime. */
export const KING_GAP = 74;
/** Realm pixels from the middle slime to the middle of the whole group. */
const GROUP_CENTRE = (KING_GAP - 22) / 2;

/** Centre the group, shifting just enough to clear the section's side panel. */
function partyAt(viewportWidth: number, viewportHeight: number, focus: number) {
  const { width } = realmSize(viewportWidth, viewportHeight);
  const centre = Math.min(0.5 - GROUP_CENTRE / width, 1 - (KING_GAP + SWORD_REACH) / width);
  if (viewportWidth < WIDE_SCREEN || Math.abs(focus - 0.5) < 0.15) return centre;
  const edge = panelEdge(viewportWidth);
  // Allow for the outer blade on the right and the outer slime on the left.
  return focus < 0.5
    ? Math.min(centre, 1 - edge - (KING_GAP + SWORD_REACH) / width)
    : Math.max(centre, edge + 36 / width);
}

/** How far the camera travels either side of a landmark while its section is read, in realm pixels. */
const DRIFT = 65;
const DRIFT_NARROW = 80;
/** Share of the screen height, either side of a boundary, spent walking to the next zone. */
const HOLD = 0.55;
/** Every stretch of scrolling moves the camera at least this far. */
const MIN_STEP = 40;
/** While a gap is on screen, the camera only edges past the landmark: this far either side, in realm pixels. */
const GAP_DRIFT = 25;
/** That slow pass starts this many screen heights below the section's top, and ends this many above its card. */
const GAP_START = 0.45;
const GAP_END = 0.35;
/** For a gap at the section's end, both are measured up from its bottom. */
const GAP_AFTER = [0.95, 0.55];

interface Stop { eye: number; value: number }
interface Path { worldX: Stop[]; left: Stop[] }

/** Everything the camera passes through, from the top of the page to the bottom. */
function pathThrough(sections: StagedSection[], viewportWidth: number, viewportHeight: number): Path {
  const { width } = realmSize(viewportWidth, viewportHeight);
  const drift = viewportWidth < WIDE_SCREEN ? DRIFT_NARROW : DRIFT;
  const path: Path = { worldX: [], left: [] };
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

    const passAt = (eye: number, worldX: number) => {
      add(path.worldX, eye, worldX);
      add(path.left, eye, worldX - width * focus);
    };
    const pass = (eye: number, part: number) => passAt(eye, zoneX(zone) + (part * 2 - 1) * drift * count);
    const linger = (from: number, to: number) => {
      passAt(from, zoneX(zone) - GAP_DRIFT);
      passAt(to, zoneX(zone) + GAP_DRIFT);
    };

    // The first section of a zone lingers on its landmark. Any others just carry on from there.
    if (section.gapBefore && i === first) linger(top + viewportHeight * GAP_START, top + viewportHeight * (section.gapBefore - GAP_END));
    else if (!sections[first].gapBefore) pass(i === 0 ? pageStart : i === first ? top + hold : top, (i - first) / count);

    if (section.gapAfter) linger(bottom - viewportHeight * GAP_AFTER[0], bottom - viewportHeight * GAP_AFTER[1]);
    else if (!sections[first].gapBefore || i === last) pass(i === sections.length - 1 ? pageEnd : i === last ? bottom - hold : bottom, (i - first + 1) / count);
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
    party: partyAt(viewportWidth, viewportHeight, section.focus),
    zone: section.zone,
    focus: section.focus,
    progress: Math.min(1, Math.max(0, (eye - section.top) / section.height)),
  };
}
