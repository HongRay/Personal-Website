/** Letters used by the string pictures. `f` takes the text colour, so it works on light and dark. */
const COLORS: Record<string, string> = {
  k: '#141a3a', r: '#c9281f', R: '#8e1a24', l: '#ee5a3c', c: '#fff0d0', C: '#d9b98c', w: '#ffffff',
  y: '#fabc2d', Y: '#c47f12', h: '#ffe07a', o: '#f2561d', b: '#3f8fe8', i: '#9bdcff', m: '#e561c6', M: '#a8348f',
  g: '#58c662', d: '#2f8a48', t: '#8a5a34', s: '#c9d2ea', f: 'currentColor',
};

/** Draws a string picture. Neighbouring pixels of one colour share a rectangle, which keeps the page light. */
const Pixels = ({ art, className }: { art: string[]; className?: string }) => (
  <svg viewBox={`0 0 ${art[0].length} ${art.length}`} shapeRendering="crispEdges" aria-hidden="true" className={className}>
    {art.flatMap((row, y) => [...row.matchAll(/([^.])\1*/g)].map(({ 0: run, index }) => (
      <rect key={`${index}-${y}`} x={index} y={y} width={run.length} height={1} fill={COLORS[run[0]]} />
    )))}
  </svg>
);

export default Pixels;
