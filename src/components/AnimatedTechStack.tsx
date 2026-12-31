import { CSSProperties, useState } from 'react';
import { techIcons } from '@/lib/configs';
import TechButton from './TechButton';

const edges = ['left', 'right', 'top', 'bottom'] as const;

function scatterBubbles() {
  const icons = [...techIcons];
  for (let i = icons.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [icons[i], icons[j]] = [icons[j], icons[i]];
  }

  // Give the taller sides the spare bubbles. Flex distributes only the free space,
  // so even two close neighbours have room to float and remain clickable.
  return edges.map((edge, index) => {
    const bubbles = icons.filter((_, i) => i % edges.length === index).map(tech => ({
      tech,
      style: {
        '--weight': 0.3 + Math.random() ** 2 * 3,
        '--offset': Math.random(),
        '--shrink': `${Math.floor(Math.random() * 12)}px`,
        animationDelay: `-${tech.delay}`,
        animationDuration: tech.duration,
      } as CSSProperties,
    }));
    return { edge, bubbles };
  });
}

export default function AnimatedTechStack() {
  const [clusters] = useState(scatterBubbles);
  return clusters.map(({ edge, bubbles }) => (
    <div key={edge} className="tech-cluster" data-side={edge} aria-hidden="true">
      {bubbles.map(({ tech, style }, index) => (
        <div key={tech.name} className="animate-float" style={style}>
          <TechButton
            name={tech.name}
            icon={tech.icon}
            floating
            showMarker={index === 0 && (edge === 'left' || edge === 'right')}
          />
        </div>
      ))}
    </div>
  ));
}
