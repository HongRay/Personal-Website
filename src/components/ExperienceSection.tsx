import { CSSProperties } from 'react';
import { experiences } from '@/lib/information/experience';
import ExperienceCard from './ExperienceCard';
import Stage from './world/Stage';

const ExperienceSection = ({ isIndexPage = false }: { isIndexPage?: boolean }) => (
  <Stage id="experience" zone="village" gapBefore={1.9} className="min-h-[150svh] pb-[42svh]">
    <div className="mx-auto max-w-6xl px-4 pt-[16svh] sm:px-6">
      <div id="experience-cards" className="pixel-panel rise mb-10 scroll-mt-24 inline-block px-5 py-4">
        <h2 className="font-display text-4xl sm:text-5xl">The deck so far</h2>
        <p className="mt-1 text-muted-foreground">Every role I've played. Gold cards are in play now.</p>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {experiences.map((experience, i) => (
          <li key={experience.id} className="deal h-full" style={{ '--i': i } as CSSProperties}>
            <ExperienceCard experience={experience} fromIndex={isIndexPage} />
          </li>
        ))}
      </ul>
    </div>
  </Stage>
);

export default ExperienceSection;
