import { SpellId } from '@/lib/world/spells';

const COLORS: Record<string, string> = {
  k: '#141a3a', w: '#ffffff', y: '#fabc2d', o: '#f2561d', r: '#c9281f', b: '#3f8fe8', c: '#9bdcff',
  g: '#58c662', d: '#2f8a48', p: '#c684ff', v: '#6b2cc0', s: '#c9d2ea', n: '#7a86ad', m: '#e561c6',
};

const ART: Record<SpellId, string[]> = {
  fireworks: ['.....y......', '.r...y...b..', '..r..y..b...', '...r...b....', '.....w......', 'yyy.www.yyy.', '.....w......', '...b...r....', '..b..y..r...', '.b...y...r..', '.....y......', '............'],
  meteor: ['..........r.', '........r.o.', '.......ro.r.', '.....r.oyr..', '....royyo...', '...ryyyor...', '..nnnyyr....', '.nnsnnyr....', '.nsnnnr.....', '.nnnknn.....', '..nnnn......', '............'],
  lightning: ['...ssss.....', '..ssssssss..', '.sssssssssn.', '.nssssssnnn.', '..nnnnnnnn..', '.....yy.....', '....yy......', '...yyyyy....', '.....yy.....', '....yy......', '....y.......', '............'],
  slimes: ['............', '....gggg....', '..ggcggggg..', '..gcggggggg.', '.ggkggkgggg.', '.ggkggkgggd.', '.dggggggddd.', '....mmmm....', '..mmwmmmmbb.', '.mmkmmkmbbbb', '.mmkmmkmbkbk', '.mmmmmmmbbbb'],
  moon: ['....wwww....', '..wwwwss....', '.wwwss......', '.wwss.....w.', 'wwws........', 'wwws....w...', 'wwws........', 'wwwss.....w.', '.wwwss...ss.', '.wwwwssssss.', '..wwwwwss...', '....wwww....'],
  snow: ['.....w......', '...w.w.w....', '....www.....', '.w...w...w..', '..ww.w.ww...', 'wwwwwcwwwww.', '..ww.w.ww...', '.w...w...w..', '....www.....', '...w.w.w....', '.....w......', '............'],
  rain: ['...ssss.....', '..ssssssss..', '.sssssssssn.', '.nssssssnnn.', '..nnnnnnnn..', '............', '..b...b...b.', '..b...b...b.', '....b...b...', '.b..b.b.b...', '.b....b.....', '............'],
  ice: ['......w.....', '.....wc.....', '.....wcb....', '..w..wcb....', '..wc.wcb..w.', '..wcbwcb.wc.', '..wcbwccbwcb', '.wwcbwccbwcb', '.wccbwccbwcb', '.wccbwccbwcb', 'wwccbwccbwcb', 'bbbbbbbbbbbb'],
  giant: ['....bbbbb...', '..bbccbbbbb.', '.bbccbbbbbb.', '.bcbbbbbbbbb', 'bbbkkbbkkbbb', 'bbbkkbbkkbbb', 'bbbkkbbkkbbb', 'bbbbbbbbbbbb', 'bbbbbkkbbbbb', 'bbbbbbbbbbbb', 'vbbbbbbbbbbv', '.vvvvvvvvvv.'],
  nature: ['...n....n...', '....n..n....', '.bbb.kk.bbb.', 'bccbbkkbbccb', 'bccccbbccccb', 'bbcccbbcccbb', '.bbbbkkbbbb.', '..bbbkkbbb..', '.bcbbkkbbcb.', '.bccbkkbccb.', '..bbb..bbb..', '............'],
  arcane: ['.....p......', '.....p...w..', '....ppp.....', '....pwp.....', '.pppwwwppp..', 'ppwwwwwwwpp.', '.pppwwwppp..', '....pwp.....', '.w..ppp.....', '.....p...w..', '.....p......', '............'],
  sky: ['.....y......', '.y...y......', '..y..y.s....', '....yyssss..', '...yyys..ss.', '...yyys...s.', 'yy.yyys...s.', '...yyys...s.', '...yyys..ss.', '....yyssss..', '..y..y.s....', '.y...y......'],
};

/** A little pixel picture of a spell. */
const SpellIcon = ({ id, className }: { id: SpellId; className?: string }) => (
  <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" className={className}>
    {ART[id].flatMap((row, y) => [...row].map((key, x) => key !== '.' && (
      <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={COLORS[key]} />
    )))}
  </svg>
);

export default SpellIcon;
