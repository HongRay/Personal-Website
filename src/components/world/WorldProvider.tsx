import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cameraFor, StagedSection, WIDE_SCREEN } from '@/lib/world/camera';
import type { WorldEngine } from '@/lib/world/engine';
import { setSound } from '@/lib/world/sound';
import { ToyId, TOYS } from '@/lib/world/toys';
import { ZoneId } from '@/lib/world/zones';
import { useSky } from './sky-context';
import { World, WorldContext } from './world-context';

const FOUND_KEY = 'realm-found';
/** Zones that are always shown at night. */
const NIGHT_ZONES: readonly ZoneId[] = ['tower'];
/** Long enough that jumping past a night zone does not flash the page. */
const NIGHTFALL_MS = 200;

const loadFound = (): Set<ToyId> => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(FOUND_KEY) ?? '[]');
    return new Set(TOYS.map((toy) => toy.id).filter((id) => Array.isArray(saved) && saved.includes(id)));
  } catch {
    return new Set();
  }
};

/** Owns the live backdrop and keeps its camera in step with the page. */
const WorldProvider = ({ children }: { children: ReactNode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<WorldEngine | null>(null);
  const { pathname } = useLocation();
  const { isNight, toggle: toggleSky, setScene } = useSky();
  const reducedMotion = useReducedMotion();
  const [zone, setZone] = useState<ZoneId>('arena');
  const [found, setFound] = useState(loadFound);
  const [latest, setLatest] = useState<ToyId | null>(null);
  const [soundOn, setSoundOn] = useState(false);

  const foundRef = useRef(found);

  const skyRef = useRef({ isNight, toggleSky });
  skyRef.current = { isNight, toggleSky };

  const syncCamera = useCallback((jump = false) => {
    const elements = [...document.querySelectorAll<HTMLElement>('[data-zone]')];
    if (!elements.length) return;
    const viewport = window.innerHeight;
    const wide = window.innerWidth >= WIDE_SCREEN;
    const sections = elements.map((element, i): StagedSection => {
      const { gapBefore, gapAfter } = element.dataset;
      const box = element.getBoundingClientRect();
      return {
        zone: element.dataset.zone as ZoneId,
        focus: wide ? Number(element.dataset.focus ?? 0.5) : 0.5,
        top: box.top + window.scrollY,
        height: box.height,
        // A page's first section opens on its card, so it has no gap before it.
        gapBefore: wide || i === 0 ? 0 : Number(gapBefore ?? 0),
        gapAfter: !wide && gapAfter === 'true',
      };
    });
    // Sections read these variables to drive their own scroll effects in CSS.
    elements.forEach((element, i) => {
      const { top, height } = sections[i];
      const offset = window.scrollY - top;
      if (offset < -viewport * 1.2 || offset > height + viewport * 0.2) return;
      const travel = Math.max(1, height - viewport);
      element.style.setProperty('--progress', Math.min(1, Math.max(0, offset / travel)).toFixed(3));
      element.style.setProperty('--enter', Math.min(1, Math.max(0, 1 + offset / viewport)).toFixed(3));
    });
    const target = cameraFor(sections, window.scrollY, window.innerWidth, viewport);
    setZone(target.zone);
    engineRef.current?.setTarget(target, jump);
  }, []);

  // The engine loads after the first paint so text never waits for the scenery.
  useEffect(() => {
    let cancelled = false;
    void import('@/lib/world/engine').then(({ WorldEngine }) => {
      if (cancelled || !canvasRef.current || !labelsRef.current) return;
      engineRef.current = new WorldEngine(canvasRef.current, labelsRef.current, {
        night: skyRef.current.isNight,
        reducedMotion,
        onToggleSky: () => skyRef.current.toggleSky(),
        onToy: (id) => {
          setLatest(id);
          setFound((previous) => {
            if (previous.has(id)) return previous;
            const next = new Set(previous).add(id);
            localStorage.setItem(FOUND_KEY, JSON.stringify([...next]));
            return next;
          });
        },
      });
      engineRef.current.setFound(foundRef.current);
      syncCamera(true);
    });
    return () => {
      cancelled = true;
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [reducedMotion, syncCamera]);

  useEffect(() => engineRef.current?.setNight(isNight), [isNight]);

  // Drones hunt at night. The visitor's own choice of sky returns on the way out.
  useEffect(() => {
    const timer = window.setTimeout(() => setScene(NIGHT_ZONES.includes(zone) ? 'dark' : null), NIGHTFALL_MS);
    return () => window.clearTimeout(timer);
  }, [zone, setScene]);

  useEffect(() => {
    foundRef.current = found;
    engineRef.current?.setFound(found);
  }, [found]);

  useEffect(() => {
    let queued = 0;
    const onScroll = () => {
      queued ||= requestAnimationFrame(() => {
        queued = 0;
        syncCamera();
      });
    };
    onScroll();
    const observer = new ResizeObserver(onScroll);
    observer.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(queued);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [pathname, syncCamera]);

  const world = useMemo<World>(() => ({
    zone,
    found,
    latest,
    soundOn,
    toggleSound: () => {
      setSound(!soundOn);
      setSoundOn(!soundOn);
    },
    poke: (id) => engineRef.current?.poke(id),
    cast: (spell) => engineRef.current?.cast(spell),
    burstAt: (x, y) => engineRef.current?.burstAt(x, y),
  }), [zone, found, latest, soundOn]);

  return (
    <WorldContext.Provider value={world}>
      <canvas ref={canvasRef} aria-hidden="true" className="world-canvas" />
      <canvas ref={labelsRef} aria-hidden="true" className="world-canvas pointer-events-none" />
      {children}
    </WorldContext.Provider>
  );
};

export default WorldProvider;
