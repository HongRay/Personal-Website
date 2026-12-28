/** The steel gauntlet from the cursor set (scripts/cursors.mjs), held up in greeting. */
const HAND = [
  '........KKK.........',
  '.......KWWHKKKK.....',
  '...KKK.KWHLKWWHK....',
  '..KWWHKKWHLKWHLK....',
  '..KWHLKKWHLKWHLKKKK.',
  '..KWHLKKMMMKWHLKWWHK',
  '...KMMMKWHLKMMMKWHLK',
  '...KWHLKWHLKWHLKMMMK',
  '...KWHLKWHLKWHLKWHK.',
  '.KKKWHLKWHLKWHLKHLK.',
  'KWWKWHLHHHLHHHLHHLK.',
  'KWHLKHWWWHHHHHHHLLK.',
  '.KHLHHWWHHHHHHHLLMK.',
  '.KLLLHHHHHHHHLLLMK..',
  '..KKLLLLLLLLLLMMK...',
  '...KKGYYGGGGGggK....',
  '....KGYYGGGGGggK....',
  '...KWWHHLLLLLMMMK...',
  '..KBBBBBBBBBBBbbbK..',
  '...KKKKKKKKKKKKKK...',
];
const COLORS: Record<string, string> = {
  K: '#141a3a', W: '#f4f6ff', H: '#d3dbee', L: '#a9b3cc', M: '#5f6a88',
  Y: '#fff0a0', G: '#fabc2d', g: '#c97a12', B: '#3f8fe8', b: '#2563b8',
};

const WavingHand = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" shapeRendering="crispEdges" overflow="visible" aria-hidden="true" className={className}>
    <g className="animate-wave">
      {HAND.flatMap((row, y) => [...row.matchAll(/([^.])\1*/g)].map(({ 0: run, 1: key, index }) => (
        <rect key={`${index}-${y}`} x={index} y={y} width={run.length} height={1} fill={COLORS[key]} />
      )))}
    </g>
  </svg>
);

export default WavingHand;
