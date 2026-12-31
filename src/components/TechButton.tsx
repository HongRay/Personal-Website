import { MouseEvent, useState } from 'react';
import { play } from '@/lib/world/sound';
import ClickMarker from './ClickMarker';

interface TechButtonProps {
  name: string;
  icon: string;
  floating?: boolean;
  showMarker?: boolean;
}

/** A stepped ring breaks into water drops and four-point highlights. */
const BubbleBurst = () => (
  <svg className="bubble-burst" viewBox="0 0 40 40" shapeRendering="crispEdges" aria-hidden="true">
    <path
      className="bubble-rim" fill="none" stroke="#e5ffff" strokeWidth="2"
      d="M15 5h10v2h4v2h2v2h2v4h2v10h-2v4h-2v2h-2v2h-4v2H15v-2h-4v-2H9v-2H7v-4H5V15h2v-4h2V9h2V7h4z"
    />
    <g className="bubble-drops" fill="#74ecff">
      <path d="M18 1h3v5h-3zM3 12h4v3H3zM2 25h4v2H2zM33 26h4v3h-4zM21 34h3v4h-3zM34 14h3v2h-3z" />
      <path fill="#fff49c" d="M8 3h2v3h3v2h-3v3H8V8H5V6h3zM29 29h2v2h2v2h-2v2h-2v-2h-2v-2h2z" />
      <path fill="white" d="M29 3h2v2h2v2h-2v2h-2V7h-2V5h2zM8 29h2v3h3v2h-3v3H8v-3H5v-2h3zM36 19h3v3h-3z" />
    </g>
  </svg>
);

/** Keep the effect inside the button so it stays above the inventory and follows the floating icons. */
export default function TechButton({ name, icon, floating = false, showMarker }: TechButtonProps) {
  const [burst, setBurst] = useState(0);
  const pop = (event: MouseEvent<HTMLButtonElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const pan = ((left + width / 2) / window.innerWidth - 0.5) * 1.4;
    play('slimePop', { pan, rate: 0.95 + Math.random() * 0.35 });
    setBurst((previous) => previous + 1);
  };

  return (
    <button
      type="button"
      className={floating ? 'tech-float' : 'slot'}
      title={floating ? name : undefined}
      tabIndex={floating ? -1 : undefined}
      disabled={floating && burst > 0}
      onClick={pop}
    >
      {showMarker && !burst && <ClickMarker />}
      <span className="tech-icon" key={burst}>
        <span className={burst ? 'tech-shell popping' : 'tech-shell'} onAnimationEnd={() => setBurst(0)}>
          <img src={icon} alt="" className="logo-tile" draggable={false} loading={floating ? 'eager' : 'lazy'} />
        </span>
        {burst > 0 && <BubbleBurst />}
      </span>
      {!floating && <span className="w-full text-xs leading-tight">{name}</span>}
    </button>
  );
}
