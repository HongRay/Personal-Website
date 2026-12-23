import { photos } from '@/lib/information/photos';
import PhotoFrame from './PhotoFrame';
import WavingHand from './WavingHand';
import SpellPrompt from './world/SpellPrompt';
import Stage from './world/Stage';

const HeroSection = () => (
  <Stage id="top" zone="arena" focus={0.7} className="min-h-[120svh] pb-[75svh] lg:pb-[30svh]">
    <div className="grid gap-8 px-4 pt-20 sm:px-6 lg:grid-cols-2 lg:px-12 lg:pt-[max(5rem,11svh)]">
      <div className="mx-auto w-full max-w-xl lg:mx-0">
        <h1 className="world-text font-display text-5xl font-bold leading-[0.95] sm:text-7xl">
          Hi, I am <WavingHand className="inline-block h-[0.95em] w-[0.95em] align-[-0.1em]" />
          <br />
          Hong Ray
        </h1>
        <p className="world-text mt-4 text-lg font-medium sm:text-xl">
          Application engineer by day, head developer of DT Terminal, and king of a few slimes.
        </p>
        <div className="mt-5">
          <SpellPrompt compact />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <a href="#about" className="pixel-button">Start the journey</a>
          <p className="world-text font-medium">or click anything with an arrow</p>
        </div>
      </div>
      <div className="mx-auto flex h-fit max-w-xl items-start justify-center gap-4 lg:mr-24 lg:mt-1 lg:gap-6">
        <PhotoFrame photo={photos.portrait} angle={-4} className="w-1/3 lg:w-44" />
        <PhotoFrame photo={photos.team} angle={3} className="mt-3 w-1/3 lg:w-36" />
        <PhotoFrame photo={photos.setup} angle={-2} className="w-1/3 lg:w-36" />
      </div>
    </div>
  </Stage>
);

export default HeroSection;
