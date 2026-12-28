import { useState } from 'react';

const KEY = 'standard-cursor';

const readSaved = () => {
  try {
    return localStorage.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
};

/** src/index.css drops the pixel cursors while this attribute is set. */
const apply = (standard: boolean) => document.documentElement.toggleAttribute('data-standard-cursor', standard);

// Runs before the first render, so a saved choice never flashes the pixel cursor.
apply(readSaved());

/** Lets visitors with an enlarged system cursor have it back, since the page cannot detect one. */
const CursorToggle = () => {
  const [standard, setStandard] = useState(readSaved);

  const toggle = () => {
    const next = !standard;
    setStandard(next);
    apply(next);
    try {
      localStorage.setItem(KEY, next ? 'yes' : 'no');
    } catch {
      // Storage is blocked: the choice lasts until the page is reloaded.
    }
  };

  return (
    <button type="button" onClick={toggle} className="cursor-toggle underline underline-offset-2">
      {standard ? 'Use pixel cursor' : 'Use standard cursor'}
    </button>
  );
};

export default CursorToggle;
