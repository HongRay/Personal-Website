import { CSSProperties } from 'react';
import { belief } from '@/lib/information/journey';
import SpellPrompt from './world/SpellPrompt';
import Stage from './world/Stage';

/** Splits the belief into words, remembering which ones sit between asterisks. */
const words = belief.split('*').flatMap((part, i) =>
  part.trim().split(/\s+/).filter(Boolean).map((text) => ({ text, strong: i % 2 === 1 })));

const FrontierSection = () => (
  <>
    <Stage id="frontier" zone="frontier" className="min-h-[260svh] pb-0">
      <div className="sticky top-0 flex h-[100svh] items-start justify-center px-5 pt-[13svh]">
        <h2 className="world-text max-w-5xl text-center font-display text-[1.7rem] leading-tight sm:text-4xl lg:text-5xl">
          {words.map(({ text, strong }, i) => (
            <span
              key={i}
              className={`lit-word ${strong ? 'text-[#ffd34d]' : ''}`}
              style={{ '--i': i / words.length } as CSSProperties}
            >
              {text}{' '}
            </span>
          ))}
        </h2>
      </div>
    </Stage>
    <Stage id="spellbook" zone="frontier" className="min-h-[125svh]">
      <div className="mx-auto max-w-3xl px-4 pt-[13svh] sm:px-6">
        <SpellPrompt />
      </div>
    </Stage>
  </>
);

export default FrontierSection;
