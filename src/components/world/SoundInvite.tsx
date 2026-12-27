import { useWorld } from './world-context';

const COLORS: Record<string, string> = {
  k: '#141a3a', r: '#c9281f', R: '#8e1a24', l: '#ee5a3c', c: '#fff0d0', C: '#d9b98c', w: '#ffffff',
  y: '#fabc2d', Y: '#c47f12', h: '#ffe07a', o: '#f2561d', b: '#8a5932',
};

const WIDTH = 44;
const RADIUS = 21;
const TAPER_FROM = 27;
const MOUTH = 47;
const ROPES = 9;

/** Half the balloon's width on a given row: a round top that narrows to its mouth. */
const halfWidth = (row: number) => {
  const round = (y: number) => Math.sqrt(Math.max(0, RADIUS ** 2 - (RADIUS - y - 0.5) ** 2));
  if (row <= TAPER_FROM) return Math.round(round(row));
  const t = (row - TAPER_FROM) / (MOUTH - TAPER_FROM);
  return Math.round(round(TAPER_FROM) + (5 - round(TAPER_FROM)) * t ** 1.15);
};

/** The stripes follow the curve of the balloon, and its right side falls into shade. */
const balloonPixel = (x: number, row: number) => {
  const half = halfWidth(row);
  const across = x + 0.5 - WIDTH / 2;
  if (Math.abs(across) > half) return '.';
  const above = row ? halfWidth(row - 1) : 0;
  if (Math.abs(across) > half - 1 || Math.abs(across) > above || row === MOUTH) return 'k';
  const turn = Math.asin(across / half) / Math.PI + 0.5;
  const red = Math.floor(turn * 7) % 2 === 0;
  const shade = turn + ((x + row) % 2 ? 0.04 : -0.04);
  if (shade > 0.74) return red ? 'R' : 'C';
  if (red && shade > 0.2 && shade < 0.36 && row < 24) return 'l';
  return red ? 'r' : 'c';
};

const BALLOON = [
  ...Array.from({ length: MOUTH + 1 }, (_, row) => Array.from({ length: WIDTH }, (_, x) => balloonPixel(x, row)).join('')),
  // Ropes fan out to the speaker, with the burner's flame between them.
  ...Array.from({ length: ROPES }, (_, row) => {
    const spread = 5 + Math.round((row / (ROPES - 1)) * 5);
    const flame = [1, 2, 2, 1][row - 2] ?? 0;
    return Array.from({ length: WIDTH }, (_, x) => {
      const across = x + 0.5 - WIDTH / 2;
      if (Math.abs(across) < flame) return Math.abs(across) < 1 && row > 2 ? 'h' : 'o';
      return Math.abs(Math.abs(across) - spread + 0.5) < 0.1 ? 'k' : '.';
    }).join('');
  }),
];

const SPEAKER = ['......kk', '.....kkk', '....kkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '....kkkk', '.....kkk', '......kk'];
const CROSS = ['.......', '.......', 'k.....k', '.k...k.', '..k.k..', '...k...', '..k.k..', '.k...k.', 'k.....k', '.......'];
const WAVES = ['....k..', '.....k.', '..k...k', '...k..k', '...k..k', '...k..k', '...k..k', '..k...k', '.....k.', '....k..'];

const BOX_WIDTH = 24;
const BOX_HEIGHT = 18;
/** A golden block with notched corners, lit from above. */
const boxPixel = (x: number, y: number, on: boolean) => {
  const right = BOX_WIDTH - 1 - x;
  const bottom = BOX_HEIGHT - 1 - y;
  if (Math.min(x, right) + Math.min(y, bottom) === 0) return '.';
  if (Math.min(x, right, y, bottom) === 0) return 'k';
  const glyph = SPEAKER.map((row, i) => `${row}.${(on ? WAVES : CROSS)[i]}`);
  if (glyph[y - 4]?.[x - 4] === 'k') return 'k';
  return y < 3 ? 'h' : bottom < 3 ? 'Y' : 'y';
};
const box = (on: boolean) => Array.from({ length: BOX_HEIGHT }, (_, y) => Array.from({ length: BOX_WIDTH }, (_, x) => boxPixel(x, y, on)).join(''));
const BOX_ON = box(true);
const BOX_OFF = box(false);

const BIG_SPARKLE = ['....y....', '....h....', '...yhy...', '..yhwhy..', 'yhhwwwhhy', '..yhwhy..', '...yhy...', '....h....', '....y....'];
const SMALL_SPARKLE = ['..y..', '.yhy.', 'yhwhy', '.yhy.', '..y..'];
/** Where each sparkle twinkles around the speaker: its centre and width as percentages of the speaker, and its delay. */
const SPARKLES = [
  { art: BIG_SPARKLE, x: -14, y: 14, size: 34, delay: 0 },
  { art: SMALL_SPARKLE, x: -26, y: 58, size: 17, delay: 0.9 },
  { art: BIG_SPARKLE, x: 113, y: 78, size: 32, delay: 0.6 },
  { art: SMALL_SPARKLE, x: 122, y: 30, size: 19, delay: 1.4 },
  { art: SMALL_SPARKLE, x: 100, y: -8, size: 17, delay: 0.3 },
  { art: SMALL_SPARKLE, x: -6, y: 98, size: 19, delay: 1.7 },
];

/** Neighbouring pixels of one colour share a rectangle, which keeps the page light. */
const Pixels = ({ art, className }: { art: string[]; className?: string }) => (
  <svg viewBox={`0 0 ${art[0].length} ${art.length}`} shapeRendering="crispEdges" aria-hidden="true" className={className}>
    {art.flatMap((row, y) => [...row.matchAll(/([^.])\1*/g)].map(({ 0: run, index }) => (
      <rect key={`${index}-${y}`} x={index} y={y} width={run.length} height={1} fill={COLORS[run[0]]} />
    )))}
  </svg>
);

/** Browsers keep a page silent until the visitor asks, so a balloon carries the sound button in early on. */
const SoundInvite = ({ className = '' }: { className?: string }) => {
  const { soundOn, toggleSound } = useWorld();

  return (
    <button type="button" onClick={toggleSound} className={`sound-invite ${className}`}>
      <span className="sound-balloon animate-float">
        <Pixels art={BALLOON} className="block w-full" />
        <span className="sound-cargo">
          <Pixels art={soundOn ? BOX_ON : BOX_OFF} className="sound-box" />
          {SPARKLES.map(({ art, x, y, size, delay }) => (
            <span key={`${x}-${y}`} className="sparkle" style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, animationDelay: `${-delay}s` }}>
              <Pixels art={art} className="block w-full" />
            </span>
          ))}
        </span>
      </span>
      <span className="sound-words world-label">
        {soundOn ? <>SOUND IS ON<span className="sr-only">. Press to turn it off.</span></> : 'RECOMMENDED TO TURN ON SOUND FOR A BETTER EXPERIENCE'}
      </span>
    </button>
  );
};

export default SoundInvite;
