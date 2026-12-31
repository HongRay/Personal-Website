import { photos } from '@/lib/information/photos';
import Belief from './Belief';
import { AdventurePrompt, ScrollCue } from './HeroCues';
import HugRobot from './HugRobot';
import PhotoFrame from './PhotoFrame';
import WavingHand from './WavingHand';
import SoundInvite from './world/SoundInvite';
import SpellBar from './world/SpellBar';
import Stage from './world/Stage';

const HeroSection = () => (
  <Stage id="top" zone="arena" focus={0.54} gapAfter className="min-h-[120svh] pb-[100svh] lg:pb-[30svh]">
    <div className="hero-grid grid gap-6 px-4 pt-20 sm:px-6 lg:gap-x-8 lg:gap-y-0 lg:px-12 lg:pt-[max(5rem,10svh)]">
      <div className="phone-plate mx-auto w-full max-w-xl lg:mx-0">
        <div className="flex items-center gap-3 xl:gap-4">
          <h1 className="world-text shrink-0 font-display text-[clamp(2rem,11.5vw,3rem)] font-bold leading-[0.95] sm:text-7xl sm:leading-[0.95] lg:text-5xl lg:leading-[0.95] xl:text-7xl xl:leading-[0.95]">
            Hi, I am <WavingHand className="inline-block h-[0.95em] w-[0.95em] align-[-0.1em]" />
            <br />
            Hong Ray
          </h1>
          <PhotoFrame
            photo={photos.glacier}
            angle={4}
            small
            className="w-[min(24vw,6rem)] shrink-0 sm:w-28 lg:w-[6.5rem] xl:w-28 min-[1400px]:w-32 min-[1800px]:w-36"
          />
        </div>
        <p className="world-text mt-3 text-lg font-medium">
          Application engineer by day, lead founding engineer of DT Terminal, and guardian of a few slimes.
        </p>
      </div>
      <SoundInvite className="lg:col-start-2 lg:row-span-2 lg:row-start-1" />
      <div className="phone-plate mx-auto w-full max-w-xl lg:mx-0 lg:mt-4">
        <AdventurePrompt />
        <SpellBar className="lg:grid-cols-3 xl:grid-cols-4" />
        <ScrollCue />
      </div>
      <div className="mx-auto max-w-xl lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:mr-20 xl:mr-[10.5rem]">
        <div className="flex items-start justify-center gap-4">
          <PhotoFrame photo={photos.portrait} angle={-4} className="w-1/3 xl:w-32" />
          <PhotoFrame photo={photos.team} angle={3} className="mt-3 w-1/3 xl:w-28" />
          <PhotoFrame photo={photos.setup} angle={-2} className="w-1/3 xl:w-28" />
        </div>
        <div className="text-plate mt-6 flex items-start gap-4 p-4 lg:max-xl:block lg:mt-4 lg:px-3 lg:py-2">
          <HugRobot className="w-20 shrink-0 animate-float lg:w-16 lg:max-xl:float-left lg:max-xl:mr-2 lg:max-xl:w-12" />
          <div>
            <blockquote>
              <p className="world-text font-display text-xl leading-tight text-[#ffd34d]">“The only limit is your imagination.”</p>
              <footer className="world-label text-sm">Big Hero 6 (2014)</footer>
            </blockquote>
            <blockquote className="mt-1.5">
              <p className="world-text text-sm font-medium leading-snug">“<Belief />”</p>
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  </Stage>
);

export default HeroSection;
