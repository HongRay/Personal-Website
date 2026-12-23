import { createContext, useContext } from 'react';
import { SpellId } from '@/lib/world/spells';
import { ToyId } from '@/lib/world/toys';
import { ZoneId } from '@/lib/world/zones';

export interface World {
  zone: ZoneId;
  found: ReadonlySet<ToyId>;
  /** The toy found most recently, for the announcement in the status bar. */
  latest: ToyId | null;
  soundOn: boolean;
  toggleSound: () => void;
  poke: (id: ToyId) => void;
  cast: (spell: SpellId) => void;
  burstAt: (clientX: number, clientY: number) => void;
}

export const WorldContext = createContext<World | null>(null);

export function useWorld() {
  const world = useContext(WorldContext);
  if (!world) throw new Error('useWorld must be used inside <WorldProvider>');
  return world;
}
