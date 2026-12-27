import { SyntheticEvent, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useMedia } from '@/hooks/use-media';
import { WIDE_SCREEN } from '@/lib/world/camera';
import { ToyId, TOYS } from '@/lib/world/toys';
import { ZoneId } from '@/lib/world/zones';
import Pixels from './Pixels';
import { useTravel } from './use-travel';
import { useWorld } from './world-context';

const ARRIVAL_MS = 1500;
const CLOSED_KEY = 'realm-secrets-closed';

const MAP = ['kkkk....kkkk', 'kccckkkkccck', 'kcccCCCCrcrk', 'kcccCCCCcrck', 'kcccCCCCrcrk', 'kcccCCCCccck', 'kcccCCRCccck', 'kcccRCCCccck', 'kcRcCCCCccck', 'kccckkkkccck', 'kkkk....kkkk'];
const CROSS = ['cc....cc', 'ccc..ccc', '.cccccc.', '..cccc..', '..cccc..', '.cccccc.', 'ccc..ccc', 'cc....cc'];
const TICK = ['........', '.......k', '......kk', 'k....kk.', 'kk..kk..', '.kkkk...', '..kk....', '........'];

type Toy = (typeof TOYS)[number];

const wasClosed = () => {
  try {
    return localStorage.getItem(CLOSED_KEY) === 'yes';
  } catch {
    return false;
  }
};

const rememberClosed = (closed: boolean) => {
  try {
    localStorage.setItem(CLOSED_KEY, closed ? 'yes' : 'no');
  } catch {
    // The choice just lasts for this visit.
  }
};

/** Pressing a toy travels there and sets it off, no mouse needed. */
const useVisit = () => {
  const { poke } = useWorld();
  const travel = useTravel();
  return (id: ToyId, zone: ZoneId) => {
    travel(zone);
    window.setTimeout(() => poke(id), ARRIVAL_MS);
  };
};

const Tile = ({ id }: { id: ToyId }) => {
  const { found, latest } = useWorld();
  const isFound = found.has(id);
  return (
    <span className="quest-tile" data-found={isFound} data-new={id === latest}>
      {isFound && <><Pixels art={TICK} className="w-full" /><span className="sr-only">Found: </span></>}
    </span>
  );
};

/** True while a section with its panel on the right fills the lower part of the screen. */
const usePanelOnRight = () => {
  const { pathname } = useLocation();
  const [onRight, setOnRight] = useState(false);

  useEffect(() => {
    const check = () => {
      const line = window.innerHeight * 0.75;
      setOnRight([...document.querySelectorAll('.stage:has(.stage-panel-right)')].some((stage) => {
        const { top, bottom } = stage.getBoundingClientRect();
        return top < line && bottom > line;
      }));
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [pathname]);

  return onRight;
};

/** Wide screens: a list that stays beside the page until the visitor closes it. It never takes focus or blocks the realm. */
const DockedLog = () => {
  const { found } = useWorld();
  const visit = useVisit();
  const panelOnRight = usePanelOnRight();
  const [isOpen, setIsOpen] = useState(() => !wasClosed());
  const [hint, setHint] = useState<{ text: string; top: number } | null>(null);
  const [toggled, setToggled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Full-width sections make room for the list. See index.css.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-secrets', isOpen);
    return () => document.documentElement.removeAttribute('data-secrets');
  }, [isOpen]);

  const change = (open: boolean) => {
    setIsOpen(open);
    setToggled(true);
    setHint(null);
    rememberClosed(!open);
  };
  const close = () => {
    change(false);
    triggerRef.current?.focus({ preventScroll: true });
  };
  const show = (toy: Toy) => (event: SyntheticEvent<HTMLElement>) => {
    const row = event.currentTarget.getBoundingClientRect();
    const dock = event.currentTarget.closest('.quest-dock')!.getBoundingClientRect();
    setHint({ text: toy.hint, top: row.top - dock.top });
  };
  const hide = () => setHint(null);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="hud-button"
        onClick={() => change(!isOpen)}
        aria-expanded={isOpen}
        aria-label={`Secrets found: ${found.size} of ${TOYS.length}`}
      >
        <span>Secrets</span>
        <span className="tabular-nums text-highlight">{found.size}/{TOYS.length}</span>
      </button>
      {isOpen && (
        <section
          aria-label="Things to poke"
          className={`quest-dock pixel-panel ${panelOnRight ? 'quest-dock-left' : ''} ${toggled ? 'quest-dock-rise' : ''}`}
          onKeyDown={(event) => { if (event.key === 'Escape') close(); }}
        >
          <header className="flex h-9 shrink-0 items-center gap-1.5 border-b-4 border-border bg-muted pl-1.5 pr-1">
            <Pixels art={MAP} className="w-6 shrink-0" />
            <h2 className="flex-1 whitespace-nowrap text-sm font-bold">Things to poke</h2>
            <button type="button" onClick={close} className="close-key" aria-label="Close secrets list" title="Close">
              <Pixels art={CROSS} className="w-4" />
            </button>
          </header>
          <ul className="min-h-0 flex-1 overflow-y-auto" onScroll={hide}>
            {TOYS.map((toy) => (
              <li key={toy.id}>
                <button
                  type="button"
                  onClick={() => visit(toy.id, toy.zone)}
                  onMouseEnter={show(toy)}
                  onMouseLeave={hide}
                  onFocus={show(toy)}
                  onBlur={hide}
                  className="quest-row"
                >
                  <Tile id={toy.id} />
                  {toy.name}
                  <span className="sr-only">. {toy.hint}</span>
                </button>
              </li>
            ))}
          </ul>
          {hint && <p aria-hidden="true" className="quest-hint" style={{ top: hint.top }}>{hint.text}</p>}
        </section>
      )}
    </>
  );
};

/** Small screens: the same list, opened from the status bar. */
const PopoverLog = () => {
  const { found } = useWorld();
  const visit = useVisit();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger className="hud-button" aria-label={`Secrets found: ${found.size} of ${TOYS.length}`}>
        <span className="hidden sm:inline">Secrets</span>
        <span className="tabular-nums text-highlight">{found.size}/{TOYS.length}</span>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={14} className="w-[min(22rem,calc(100vw-2rem))] border-4 border-border bg-card p-0 text-card-foreground">
        <h2 className="flex items-center gap-3 border-b-4 border-border px-4 py-3 font-display text-xl">
          <Pixels art={MAP} className="w-6 shrink-0" />
          Things to poke
        </h2>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {TOYS.map((toy) => (
            <li key={toy.id}>
              <button
                type="button"
                onClick={() => { setIsOpen(false); visit(toy.id, toy.zone); }}
                className="flex w-full items-start gap-3 px-2 py-2 text-left hover:bg-muted"
              >
                <span className="mt-0.5"><Tile id={toy.id} /></span>
                <span>
                  <span className="block font-semibold">{toy.name}</span>
                  <span className="block text-sm text-muted-foreground">{toy.hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
};

const QuestLog = () => (useMedia(`(min-width: ${WIDE_SCREEN}px)`) ? <DockedLog /> : <PopoverLog />);

export default QuestLog;
