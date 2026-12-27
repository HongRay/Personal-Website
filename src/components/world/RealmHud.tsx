import { Volume2, VolumeX } from 'lucide-react';
import { TOYS } from '@/lib/world/toys';
import { ZONE_IDS, ZONE_LABELS } from '@/lib/world/zones';
import MusicPlayer from './MusicPlayer';
import QuestLog from './QuestLog';
import { useTravel } from './use-travel';
import { useWorld } from './world-context';

/** The status bar along the bottom of the screen. Its segments jump between zones. */
const RealmHud = () => {
  const { zone, found, latest, soundOn, toggleSound } = useWorld();
  const travel = useTravel();
  const reached = ZONE_IDS.indexOf(zone);
  const latestToy = TOYS.find((toy) => toy.id === latest);

  return (
    <aside aria-label="Journey status" className="hud">
      <nav aria-label="Jump to a place" className="order-first flex w-full items-center sm:order-none sm:w-auto sm:flex-1">
        {ZONE_IDS.map((id, i) => (
          <button
            key={id}
            type="button"
            onClick={() => travel(id)}
            aria-label={ZONE_LABELS[id]}
            aria-current={id === zone ? 'step' : undefined}
            className="group relative flex h-6 flex-1 items-center px-0.5 sm:h-11"
          >
            <span
              className={`h-2 w-full transition-[height] duration-100 group-hover:h-5 group-hover:bg-highlight ${
                i <= reached ? 'bg-highlight' : 'bg-muted'
              } ${id === zone ? 'h-4' : ''}`}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap border-4 border-border bg-card px-2 py-1 text-sm font-medium group-hover:block group-focus-visible:block">
              {ZONE_LABELS[id]}
            </span>
          </button>
        ))}
      </nav>
      <p className="min-w-0 truncate font-bold sm:order-first sm:w-36">{ZONE_LABELS[zone]}</p>
      <p aria-live="polite" className="hidden w-44 truncate text-right text-sm text-muted-foreground lg:block xl:hidden 2xl:block">
        {latestToy && (found.size === TOYS.length ? 'Every secret found. Well played.' : latestToy.name)}
      </p>
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <MusicPlayer />
        <button type="button" onClick={toggleSound} className="hud-button hud-sound" aria-pressed={soundOn} aria-label="Sound">
          {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          <span className="hidden sm:inline">{soundOn ? 'Sound on' : 'Sound off'}</span>
        </button>
        <QuestLog />
      </div>
    </aside>
  );
};

export default RealmHud;
