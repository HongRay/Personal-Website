import { Volume2, VolumeX } from 'lucide-react';
import { TOYS } from '@/lib/world/toys';
import { ZONE_IDS, ZONE_LABELS } from '@/lib/world/zones';
import QuestLog from './QuestLog';
import { useWorld } from './world-context';

/** The status bar along the bottom of the screen. */
const RealmHud = () => {
  const { zone, found, latest, soundOn, toggleSound } = useWorld();
  const reached = ZONE_IDS.indexOf(zone);
  const latestToy = TOYS.find((toy) => toy.id === latest);

  return (
    <aside aria-label="Journey status" className="hud">
      <p className="min-w-0 truncate font-bold sm:w-44">{ZONE_LABELS[zone]}</p>
      <div className="hidden flex-1 items-center gap-1 sm:flex" aria-hidden="true">
        {ZONE_IDS.map((id, i) => (
          <span key={id} className={`h-2 flex-1 ${i <= reached ? 'bg-highlight' : 'bg-muted'}`} />
        ))}
      </div>
      <p aria-live="polite" className="hidden w-56 truncate text-right text-sm text-muted-foreground md:block">
        {latestToy && (found.size === TOYS.length ? 'Every secret found. Well played.' : latestToy.name)}
      </p>
      <div className="ml-auto flex items-center gap-1">
        <button type="button" onClick={toggleSound} className="hud-button" aria-pressed={soundOn} aria-label="Sound">
          {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </button>
        <QuestLog />
      </div>
    </aside>
  );
};

export default RealmHud;
