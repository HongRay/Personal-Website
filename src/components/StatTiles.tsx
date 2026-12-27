import { Stat, StatIcon } from '@/lib/information/experience';
import { cn } from '@/lib/utils';
import Pixels from './world/Pixels';

const ICONS: Record<StatIcon, string[]> = {
  users: ['............', '...ff..yy...', '..ffff.yyy..', '..ffff.yyy..', '..ffff.yyy..', '...ff..yy...', '............', '.ffffff.yyy.', 'ffffffff.yyy', 'ffffffff.yyy', 'ffffffff.yyy', '............'],
  rising: ['.......fffff', '.........fff', '........ffff', '.......fff.f', '..ff..fff..f', '.ffffff.....', 'fff.ff......', 'ff........yy', '......yy..yy', '..yy..yy..yy', '..yy..yy..yy', '..yy..yy..yy'],
  cost: ['..yyyyy.....', '.yhhhhyY....', 'yhhYYyyyY...', 'yhyYYyyyY...', 'yhyYYyyyY...', 'yyyYYyy.ff..', '.yyyyyY.ff..', '..YYYY..ff..', '......ffffff', '.......ffff.', '........ff..', '............'],
  branch: ['......yyy...', '......yyy...', '......f.....', '.....ff.....', '...ffffff...', '.ffffffffff.', 'ffffffffffff', '.ff.ffff.ff.', '.ff.ffff.ff.', '.ffff..ffff.', '.ffff..ffff.', '.ffff..ffff.'],
  clock: ['...ffffff...', '..ff....ff..', '.ff..yy..ff.', 'ff...yy...ff', 'f....yy....f', 'f....yy....f', 'f....yyyy..f', 'f....yyyy..f', 'ff........ff', '.ff......ff.', '..ff....ff..', '...ffffff...'],
};

/** The numbers worth remembering, laid out like inventory slots. */
const StatTiles = ({ stats, className }: { stats: Stat[]; className?: string }) => (
  <dl className={cn('grid gap-2', stats.length > 2 ? 'sm:grid-cols-3' : 'grid-cols-2', className)}>
    {stats.map(({ icon, value, label }) => (
      <div key={label} className="stat-tile">
        <span className="stat-well"><Pixels art={ICONS[icon]} className="w-6" /></span>
        <div className="flex min-w-0 flex-col-reverse justify-center px-2">
          <dt className="text-xs leading-tight text-muted-foreground">{label}</dt>
          {/* The display font's 5 looks like an S, so numbers stay in the text font. */}
          <dd className="text-lg font-bold leading-tight">{value}</dd>
        </div>
      </div>
    ))}
  </dl>
);

export default StatTiles;
