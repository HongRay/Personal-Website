/** The effects a visitor can set off from the icons on the page. */
export type SpellId =
  | 'fireworks' | 'meteor' | 'lightning' | 'slimes' | 'moon' | 'snow'
  | 'rain' | 'ice' | 'giant' | 'nature' | 'arcane' | 'sky';

export interface Spell {
  id: SpellId;
  name: string;
  /** What the visitor will see happen. */
  effect: string;
}

export const SPELLS: Spell[] = [
  { id: 'fireworks', name: 'Fireworks', effect: 'Light up the sky' },
  { id: 'meteor', name: 'Meteors', effect: 'Two crash down' },
  { id: 'lightning', name: 'Thunder', effect: 'Lightning strikes' },
  { id: 'slimes', name: 'Slime army', effect: 'More drop in' },
  { id: 'moon', name: 'Low gravity', effect: 'Floaty slimes' },
  { id: 'snow', name: 'Snow', effect: 'Let it snow' },
  { id: 'rain', name: 'Rain', effect: 'Singapore style' },
  { id: 'ice', name: 'Ice spikes', effect: 'Mind your step' },
  { id: 'giant', name: 'Giant slime', effect: 'Grow or shrink' },
  { id: 'nature', name: 'Wildlife', effect: 'Birds fly by' },
  { id: 'arcane', name: 'Magic', effect: 'Bursts of mana' },
  { id: 'sky', name: 'Day / night', effect: 'Flip the sky' },
];
