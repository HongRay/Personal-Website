import { SPELLS } from '@/lib/world/spells';
import { cn } from '@/lib/utils';
import SpellIcon from './SpellIcon';
import { useWorld } from './world-context';

/** Floating icons that each set off an effect in the realm behind the page. */
const SpellBar = ({ className }: { className?: string }) => {
  const { cast } = useWorld();

  return (
    <ul aria-label="Effects to set off" className={cn('grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-4', className)}>
      {SPELLS.map((spell, i) => (
        <li key={spell.id}>
          <button type="button" onClick={() => cast(spell.id)} className="spell-button">
            <span className="animate-float shrink-0" style={{ animationDelay: `${i * -0.9}s` }}>
              <SpellIcon id={spell.id} className="spell-icon" />
            </span>
            <span className="world-label leading-tight">
              <span className="block text-sm font-bold leading-tight">{spell.name}</span>
              <span className="block text-xs leading-tight">{spell.effect}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default SpellBar;
