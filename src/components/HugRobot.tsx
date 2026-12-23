const HALF = [
  '.....kkkkk',
  '....kwwwww',
  '....kwwwww',
  '....kwkkww',
  '....kwkkkk',
  '....kwwwww',
  '....ksswww',
  '....kkssss',
  '...kwwwwww',
  '..kwwwwwww',
  '.kwwkwwwww',
  '.kwwkwwwww',
  'kwwkwwwwww',
  'kwwkwwwwww',
  'kwwkwwwwww',
  'kwskwwwwww',
  'kwskwwwwww',
  'kwskwwwwww',
  'ksskswwwww',
  '.kkkssssss',
  '...kwwwwwk',
  '...kwwwwwk',
  '...kswwwsk',
  '...kkkkkkk',
];
const COLORS: Record<string, string> = { k: '#141a3a', w: '#ffffff', s: '#c9d2ea' };
const WIDTH = HALF[0].length * 2;

/** A pixel tribute to Baymax, from Big Hero 6. Only half is drawn; the rest is mirrored. */
const HugRobot = ({ className }: { className?: string }) => (
  <svg viewBox={`0 0 ${WIDTH} ${HALF.length}`} shapeRendering="crispEdges" role="img" aria-label="Pixel art of Baymax" className={className}>
    {HALF.flatMap((row, y) => [...row].flatMap((key, x) => key === '.' ? [] : [x, WIDTH - 1 - x].map((column) => (
      <rect key={`${column}-${y}`} x={column} y={y} width={1} height={1} fill={COLORS[key]} />
    ))))}
    <rect x={12} y={11} width={2} height={2} fill="#c9d2ea" />
  </svg>
);

export default HugRobot;
