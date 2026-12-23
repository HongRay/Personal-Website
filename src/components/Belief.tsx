import { CSSProperties } from 'react';
import { belief } from '@/lib/information/journey';

/** The belief as words, remembering which ones sit between asterisks. */
const words = belief.split('*').flatMap((part, i) =>
  part.trim().split(/\s+/).filter(Boolean).map((text) => ({ text, strong: i % 2 === 1 })));

/** Set lit to have each word light up as its section scrolls by. */
const Belief = ({ lit = false }: { lit?: boolean }) => (
  <>
    {words.map(({ text, strong }, i) => (
      <span
        key={i}
        className={`${lit ? 'lit-word' : ''} ${strong ? 'text-[#ffd34d]' : ''}`}
        style={lit ? ({ '--i': i / words.length } as CSSProperties) : undefined}
      >
        {text}{i < words.length - 1 && ' '}
      </span>
    ))}
  </>
);

export default Belief;
