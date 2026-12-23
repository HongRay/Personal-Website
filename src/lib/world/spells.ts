/**
 * The spellbook: plain keyword matching, no model behind it. Anything it does
 * not recognise still casts something, picked from the words themselves.
 */
export type SpellId =
  | 'meteor' | 'ice' | 'lightning' | 'fireworks' | 'slimes' | 'giant' | 'moon'
  | 'snow' | 'rain' | 'nature' | 'arcane' | 'night' | 'day';

interface Spell {
  id: SpellId;
  words: string[];
  reply: string;
}

export const SPELLS: Spell[] = [
  { id: 'fireworks', words: ['firework', 'celebrate', 'party', 'ship', 'launch', 'birthday', 'win'], reply: 'Shipping day. Look up.' },
  { id: 'meteor', words: ['meteor', 'fire', 'fireball', 'burn', 'dragon', 'explode', 'boom'], reply: 'Something is falling. Stand back.' },
  { id: 'ice', words: ['ice', 'frost', 'freeze', 'spike', 'crystal'], reply: 'The ground freezes over.' },
  { id: 'lightning', words: ['lightning', 'thunder', 'storm', 'electric', 'shock', 'zap'], reply: 'The sky answers.' },
  { id: 'giant', words: ['giant', 'big', 'huge', 'grow', 'boss', 'large'], reply: 'It grew. This may have been a mistake.' },
  { id: 'slimes', words: ['slime', 'slimes', 'friend', 'army', 'monster', 'pet', 'more'], reply: 'Reinforcements have arrived.' },
  { id: 'moon', words: ['moon', 'gravity', 'float', 'space', 'fly', 'jump'], reply: 'Moon gravity. Throw the slime.' },
  { id: 'snow', words: ['snow', 'winter', 'christmas', 'cold', 'blizzard'], reply: 'Winter came early.' },
  { id: 'rain', words: ['rain', 'water', 'wet', 'monsoon', 'singapore'], reply: 'Typical Singapore weather.' },
  { id: 'nature', words: ['butterfly', 'butterflies', 'spring', 'forest', 'peace', 'bird', 'birds', 'flower'], reply: 'The wilds come to you.' },
  { id: 'night', words: ['night', 'dark', 'midnight', 'evening'], reply: 'Lights out.' },
  { id: 'day', words: ['day', 'sun', 'light', 'morning', 'bright'], reply: 'Good morning, realm.' },
  { id: 'arcane', words: ['magic', 'arcane', 'mana', 'portal', 'ai', 'spell', 'imagine'], reply: 'Pure imagination, released.' },
];

const WILD: SpellId[] = ['arcane', 'fireworks', 'slimes', 'nature', 'moon', 'lightning', 'ice'];
const MAX_SPELLS = 3;

export function readSpell(prompt: string): { spells: SpellId[]; reply: string } {
  const words: string[] = prompt.toLowerCase().match(/[a-z]+/g) ?? [];
  const matched = SPELLS.filter((spell) => spell.words.some((w) => words.includes(w) || words.includes(`${w}s`)));
  if (matched.length) {
    const cast = matched.slice(0, MAX_SPELLS);
    return { spells: cast.map((s) => s.id), reply: cast.length > 1 ? 'A combo. The realm can barely keep up.' : cast[0].reply };
  }
  const seed = [...prompt].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return { spells: [WILD[seed % WILD.length]], reply: 'Not in the book, so the realm improvised.' };
}
