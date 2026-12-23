import { PointerEvent } from 'react';

const MAX_TILT = 12;

/** Leans an element towards the mouse through the --tilt-x and --tilt-y variables. */
export function useTilt<T extends HTMLElement>() {
  const onPointerMove = (event: PointerEvent<T>) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty('--tilt-x', `${-y * MAX_TILT}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${x * MAX_TILT}deg`);
  };
  const onPointerLeave = (event: PointerEvent<T>) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };
  return { onPointerMove, onPointerLeave };
}
