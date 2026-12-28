import { techStacks } from '@/lib/configs';
import AnimatedTechStack from './AnimatedTechStack';
import Stage from './world/Stage';
import { useWorld } from './world/world-context';

const SkillsSection = () => {
  const { burstAt } = useWorld();
  return (
    <Stage id="skills" zone="forge" gapBefore={1.9} className="flex min-h-[125svh] items-center justify-center pb-0">
      <AnimatedTechStack />
      <div className="relative w-full max-w-3xl px-4 pb-[42svh] pt-24 sm:px-6">
        <div className="pixel-panel rise scroll-mt-24 p-5 sm:p-7">
          <h2 className="font-display text-4xl sm:text-5xl">Inventory</h2>
          <p className="mt-2 text-muted-foreground">
            Languages, frameworks and tools I've worked with. Click the loose ones floating around to pop them.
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
                      <span className="w-full text-xs leading-tight">{tech.name}</span>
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
