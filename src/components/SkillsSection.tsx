import { techStacks } from '@/lib/configs';
import AnimatedTechStack from './AnimatedTechStack';
import Stage from './world/Stage';
import { useWorld } from './world/world-context';

const SkillsSection = () => {
  const { burstAt } = useWorld();
  return (
    <Stage id="skills" zone="forge" className="min-h-[150svh]">
      <AnimatedTechStack />
      <div className="relative mx-auto max-w-4xl px-4 pt-[16svh] sm:px-6">
        <div className="pixel-panel rise p-5 sm:p-8">
          <h2 className="font-display text-4xl sm:text-5xl">Inventory</h2>
          <p className="mt-2 text-muted-foreground">
            Languages, frameworks and tools I've worked with. The loose ones floating about can be popped.
          </p>
          {techStacks.map((stack) => (
            <div key={stack.category} className="mt-6">
              <h3 className="font-display text-2xl text-highlight">{stack.category}</h3>
              <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
                {stack.technologies.map((tech) => (
                  <li key={tech.name}>
                    <button
                      type="button"
                      onClick={(event) => burstAt(event.clientX, event.clientY)}
                      className="slot"
                    >
                      <img src={tech.placeholder} alt="" className="logo-tile" loading="lazy" />
                      <span className="w-full truncate text-xs">{tech.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Stage>
  );
};

export default SkillsSection;
