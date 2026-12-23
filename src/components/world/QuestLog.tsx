import { useState } from 'react';
import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ToyId, TOYS } from '@/lib/world/toys';
import { ZoneId } from '@/lib/world/zones';
import { useWorld } from './world-context';

/** Lists every toy. Pressing one travels there and sets it off, no mouse needed. */
const QuestLog = () => {
  const { found, poke } = useWorld();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const visit = (id: ToyId, zone: ZoneId) => {
    setIsOpen(false);
    const travel = () => document.querySelector(`[data-zone="${zone}"]`)?.scrollIntoView({ block: 'start' });
    const needsHome = !document.querySelector(`[data-zone="${zone}"]`);
    if (needsHome) navigate('/');
    window.setTimeout(travel, needsHome ? 120 : 0);
    window.setTimeout(() => poke(id), 1100);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger className="hud-button" aria-label={`Secrets found: ${found.size} of ${TOYS.length}`}>
        <span className="hidden sm:inline">Secrets</span>
        <span className="tabular-nums text-highlight">{found.size}/{TOYS.length}</span>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={14} className="w-[min(22rem,calc(100vw-2rem))] border-4 border-border bg-card p-0 text-card-foreground">
        <h2 className="border-b-4 border-border px-4 py-3 font-display text-xl">Things to poke</h2>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {TOYS.map((toy) => (
            <li key={toy.id}>
              <button
                type="button"
                onClick={() => visit(toy.id, toy.zone)}
                className="flex w-full items-start gap-3 px-2 py-2 text-left hover:bg-muted"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center border-2 border-border">
                  {found.has(toy.id) && <Check className="h-4 w-4 text-highlight" aria-label="Found" />}
                </span>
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

export default QuestLog;
