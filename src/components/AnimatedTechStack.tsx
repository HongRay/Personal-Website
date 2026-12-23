import { MouseEvent, useEffect, useRef, useState } from 'react';
import { positions, techIcons } from '@/lib/configs';
import ClickMarker from './ClickMarker';
import { useWorld } from './world/world-context';

const RESPAWN_MS = 1400;

/** Tech icons that drift around the section and burst when clicked. */
const AnimatedTechStack = () => {
  const { burstAt } = useWorld();
  const [popped, setPopped] = useState<ReadonlySet<string>>(new Set());
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const pop = (event: MouseEvent, name: string) => {
    burstAt(event.clientX, event.clientY);
    setPopped((previous) => new Set(previous).add(name));
    timers.current.push(window.setTimeout(() => {
      setPopped((previous) => new Set([...previous].filter((other) => other !== name)));
    }, RESPAWN_MS));
  };

  return (
    <div className="absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
      {techIcons.map((tech, index) => (
        <div
          key={tech.name}
          className="absolute animate-float"
          style={{ ...positions[index], animationDelay: `-${tech.delay}`, animationDuration: tech.duration }}
        >
          {!popped.has(tech.name) && <ClickMarker />}
          <button
            type="button"
            tabIndex={-1}
            onClick={(event) => pop(event, tech.name)}
            title={tech.name}
            className={`pointer-events-auto border-4 border-border bg-white p-1 ${popped.has(tech.name) ? 'animate-pop' : ''}`}
          >
            <img src={tech.icon} alt="" className="logo-tile" draggable={false} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default AnimatedTechStack;
