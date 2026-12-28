import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { SpellId, SPELLS } from '@/lib/world/spells';
import SpellIcon from './SpellIcon';

/** Taps this soon after the tray opens are usually the end of a double tap. */
const DOUBLE_TAP_MS = 500;

interface SpellTrayProps {
  active: SpellId;
  still: boolean;
  onCast: (spell: SpellId) => void;
  onSwipe: () => void;
  onClose: () => void;
}

/** Phones and tablets: a row of effect buttons in the soil under the characters, clear of everything it sets off. */
const SpellTray = ({ active, still, onCast, onSwipe, onClose }: SpellTrayProps) => {
  const row = useRef<HTMLUListElement>(null);
  const openedAt = useRef(performance.now());
  const settled = useRef(false);

  useEffect(() => {
    const list = row.current;
    const item = list?.querySelector<HTMLElement>('[data-active]');
    if (!list || !item) return;
    const left = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
    list.scrollTo({ left, behavior: still || !settled.current ? 'instant' : 'smooth' });
    settled.current = true;
  }, [active, still]);

  return (
    <>
      {/* The first tap elsewhere brings the page back, without poking anything in the realm. */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-30"
        onClick={() => { if (performance.now() - openedAt.current > DOUBLE_TAP_MS) onClose(); }}
      />
      <div role="group" aria-label="Effects" className="spell-tray">
        <ul ref={row} className="spell-tray-row" onTouchMove={onSwipe}>
          {SPELLS.map(({ id, name }) => (
            <li key={id} data-active={id === active || undefined} className="spell-tray-item">
              <button type="button" onClick={() => onCast(id)} className="spell-tray-button">
                <SpellIcon id={id} className="h-7 w-7" />
                {name}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={onClose} aria-label="Back to the page" className="spell-tray-close">
          <X className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
        </button>
      </div>
    </>
  );
};

export default SpellTray;
