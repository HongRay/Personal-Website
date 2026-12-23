import { ZoneId, zoneX } from './zones';

/** A page section and the zone it is staged in. Offsets are document pixels. */
export interface StagedSection {
  zone: ZoneId;
  /** Where the landmark sits on screen: 0 is the left edge, 1 the right. */
  focus: number;
  top: number;
  height: number;
}

export interface CameraTarget {
  worldX: number;
  focus: number;
  zone: ZoneId;
  /** How far the reader is through the current section, 0 to 1. */
  progress: number;
}

/** The camera keeps drifting inside a section so the world never sits still. */
const DRIFT = 26;
const HOLD = 0.35;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Maps a scroll position to a camera target. Pure, so it is easy to reason about. */
export function cameraFor(sections: StagedSection[], scrollY: number, viewportHeight: number): CameraTarget {
  const eye = scrollY + viewportHeight / 2;
  const found = sections.findIndex((s) => eye < s.top + s.height);
  const index = found === -1 ? sections.length - 1 : found;
  const section = sections[index];
  const progress = clamp01((eye - section.top) / section.height);

  const hold = Math.min(section.height / 2, viewportHeight * HOLD);
  const x = zoneX(section.zone) + (progress - 0.5) * 2 * DRIFT;
  const target: CameraTarget = { worldX: x, focus: section.focus, zone: section.zone, progress };

  // Near a boundary, travel half the way towards the neighbour; it covers the other half.
  const blend = (other: StagedSection, edge: number, amount: number) => {
    const t = smooth(amount) * 0.5;
    target.worldX += (zoneX(other.zone) + edge * DRIFT - x) * t;
    target.focus += (other.focus - section.focus) * t;
  };
  const next = sections[index + 1];
  const previous = sections[index - 1];
  const toBottom = section.top + section.height - eye;
  const toTop = eye - section.top;
  if (next && toBottom < hold) blend(next, -1, 1 - toBottom / hold);
  else if (previous && toTop < hold) blend(previous, 1, 1 - Math.max(0, toTop) / hold);
  return target;
}
