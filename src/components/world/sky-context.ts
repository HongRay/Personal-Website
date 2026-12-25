import { createContext, useContext } from 'react';

export type Sky = 'light' | 'dark';

export interface SkyControl {
  isNight: boolean;
  toggle: () => void;
  /** Shows one sky for now, on top of the visitor's own choice. Null goes back to that choice. */
  setScene: (sky: Sky | null) => void;
}

export const SkyContext = createContext<SkyControl | null>(null);

export function useSky() {
  const sky = useContext(SkyContext);
  if (!sky) throw new Error('useSky must be used inside <SkyProvider>');
  return sky;
}
