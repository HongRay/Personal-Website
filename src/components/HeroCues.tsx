import Pixels from './world/Pixels';

const HAND = ['...kk.......', '..khyk......', '..khyk......', '..khykkk....', '..khykyykkk.', 'kkkhykyykyyk', 'khykyyyyyyyk', 'khyyyyyyyyYk', '.khyyyyyyyYk', '.kyyyyyyyyYk', '..kyyyyyYYk.', '..kkkkkkkkk.'];
const MOUSE = ['..kkkkkk..', '.kwwsswwk.', 'kwwwkkwwwk', 'kwwkkkkwwk', 'kwwkkkkwsk', 'kwwkkkkwsk', 'kwwkkkkwsk', 'ksswkkwssk', 'kwwsssswsk', 'kwwwwwwwsk', 'kwwwwwwwsk', 'kwwwwwwssk', '.kwwwsssk.', '..kkkkkk..'];
const WHEEL = ['hh', 'yy'];

/** Tells visitors that the effect icons below it are buttons. */
export const AdventurePrompt = () => (
  <p className="world-text mb-3 flex items-center gap-2 whitespace-nowrap font-display text-2xl leading-7 text-[#c4f6ff]">
    Click for adventure!!!
    <span className="cue-hand"><Pixels art={HAND} className="w-6" /></span>
  </p>
);

/** A mouse with a turning wheel, or a swiping hand on touch screens. */
export const ScrollCue = () => (
  <p className="scroll-cue world-text flex items-center gap-3 font-display text-2xl">
    Scroll to explore
    <span className="scroll-mouse">
      <Pixels art={MOUSE} className="w-5" />
      <span className="scroll-wheel"><Pixels art={WHEEL} className="block w-1" /></span>
    </span>
    <span className="scroll-swipe"><Pixels art={HAND} className="w-6" /></span>
  </p>
);
