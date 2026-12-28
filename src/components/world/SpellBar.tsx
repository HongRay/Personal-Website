import { MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMedia } from '@/hooks/use-media';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { SpellId, SPELLS } from '@/lib/world/spells';
import { cn } from '@/lib/utils';
import SpellIcon from './SpellIcon';
import SpellTray from './SpellTray';
import { useWorld } from './world-context';

/** How long the page stays out of the way after a press. */
const SHOW_MS = 4000;
const LONG_SHOW_MS = 6000;
const LONG_SPELLS: readonly SpellId[] = ['snow', 'rain', 'moon', 'nature'];
/** Scrolling this many pixels brings the page straight back. */
const SCROLL_SLACK = 24;

interface Show {
  spell: SpellId;
  /** A tap docks the buttons in a tray. A key press leaves them where they are, so focus never moves. */
  layout: 'tray' | 'grid';
}

/** Floating icons that each set off an effect in the realm behind the page. Below desktop width, the page then steps aside to show it. */
const SpellBar = ({ className }: { className?: string }) => {
  const { cast } = useWorld();
  const narrow = useMedia('(max-width: 1023px)');
  const still = useReducedMotion();
  const [show, setShow] = useState<Show | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const timer = useRef(0);
  const until = useRef(0);
  const showing = show !== null;

  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    until.current = 0;
    if (document.activeElement?.closest('.spell-tray'))
      grid.current?.querySelector<HTMLElement>('[data-latest] button')?.focus({ preventScroll: true });
    setShow(null);
  }, []);

  const stayFor = useCallback((ms: number) => {
    until.current = Math.max(until.current, performance.now() + ms);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(close, until.current - performance.now());
  }, [close]);

  const press = (spell: SpellId, layout: Show['layout']) => {
    cast(spell);
    if (!narrow) return;
    setShow({ spell, layout });
    stayFor(LONG_SPELLS.includes(spell) ? LONG_SHOW_MS : SHOW_MS);
  };

  useEffect(() => {
    if (!showing) return;
    if (!narrow) return close();
    const from = window.scrollY;
    const onScroll = () => { if (Math.abs(window.scrollY - from) > SCROLL_SLACK) close(); };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [showing, narrow, close]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <>
      <ul
        ref={grid}
        aria-label="Effects to set off"
        data-show={show?.layout}
        className={cn('grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-4', className)}
      >
        {SPELLS.map((spell, i) => (
          <li key={spell.id} data-latest={show?.spell === spell.id || undefined}>
            <button
              type="button"
              // Presses made with a key report no click count.
              onClick={(event: MouseEvent) => press(spell.id, event.detail === 0 ? 'grid' : 'tray')}
              className="spell-button"
            >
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
      {narrow && show?.layout === 'tray' && createPortal(
        <SpellTray active={show.spell} still={still} onCast={(spell) => press(spell, 'tray')} onSwipe={() => stayFor(SHOW_MS)} onClose={close} />,
        document.body,
      )}
    </>
  );
};

export default SpellBar;
