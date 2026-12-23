import Stage from './world/Stage';

const HeroSection = () => (
  <Stage id="top" zone="arena" className="min-h-[118svh]">
    <div className="hero-copy mx-auto flex max-w-4xl flex-col items-center px-5 pt-[13svh] text-center">
      <h1 className="world-text font-display text-7xl font-bold leading-[0.9] sm:text-8xl lg:text-9xl">Hong Ray</h1>
      <p className="world-text mt-5 max-w-2xl text-lg font-medium sm:text-2xl">
        Application engineer by day, head developer of DT Terminal, and still at it when the guild logs off.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-4">
        <a href="#about" className="pixel-button">Start the journey</a>
        <a href="#contact" className="pixel-button pixel-button-quiet">Contact me</a>
      </div>
    </div>
  </Stage>
);

export default HeroSection;
