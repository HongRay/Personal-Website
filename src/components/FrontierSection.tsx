import Belief from './Belief';
import Stage from './world/Stage';

const FrontierSection = () => (
  <Stage id="frontier" zone="frontier" focus={0.78} className="min-h-[200svh] pb-0">
    <div className="sticky top-0 flex h-[100svh] items-start justify-center px-5 pt-[13svh]">
      <h2 className="world-text max-w-5xl text-center font-display text-[1.7rem] leading-tight sm:text-4xl lg:text-5xl">
        <Belief lit />
      </h2>
    </div>
  </Stage>
);

export default FrontierSection;
