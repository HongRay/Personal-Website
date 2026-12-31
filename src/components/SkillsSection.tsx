import { techStacks } from '@/lib/configs';
import AnimatedTechStack from './AnimatedTechStack';
import Stage from './world/Stage';
import TechButton from './TechButton';

const SkillsSection = () => {
  return (
    <Stage id="skills" zone="forge" gapBefore={1.9} className="flex min-h-[125svh] items-center justify-center pb-0">
      <div className="relative w-full pb-[42svh] pt-12">
        <div className="inventory-frame relative mx-auto rise">
          <AnimatedTechStack />
          <div className="pixel-panel scroll-mt-3 px-3 py-5 min-[480px]:px-5 lg:px-7 lg:py-4">
            <h2 className="font-display text-4xl sm:text-5xl">Inventory</h2>
            <p className="mt-2 text-muted-foreground">
              Languages, frameworks and tools I've worked with. Click the loose ones floating around to pop them.
            </p>
            {techStacks.map((stack) => (
              <div key={stack.category} className="mt-6 lg:mt-4">
                <h3 className="font-display text-2xl text-highlight">{stack.category}</h3>
                <ul className="mt-3 grid grid-cols-2 gap-2 min-[372px]:grid-cols-3 md:grid-cols-6 lg:mt-2 lg:grid-cols-9">
                  {stack.technologies.map((tech) => (
                    <li key={tech.name}>
                      <TechButton name={tech.name} icon={tech.placeholder} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Stage>
  );
};

export default SkillsSection;
