import { useEffect, useRef } from 'react';
import { ARROW_HEIGHT, CLICK_LABEL, drawArrow, drawLabel, labelHeight, labelWidth } from '@/lib/world/marker';

const SCALE = 2;
const WIDTH = labelWidth(CLICK_LABEL);
const ARROW_TOP = labelHeight(CLICK_LABEL) + 1;
const HEIGHT = ARROW_TOP + ARROW_HEIGHT;

/** The realm's "CLICK ME" arrow, for toys that live on the page. Sits above its positioned parent. */
const ClickMarker = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    drawLabel(ctx, CLICK_LABEL, WIDTH / 2, 0);
    drawArrow(ctx, Math.floor(WIDTH / 2), ARROW_TOP);
  }, []);

  return (
    <canvas
      ref={ref}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      className="animate-marker pointer-events-none absolute bottom-full left-1/2 mb-1 max-w-none [image-rendering:pixelated]"
      style={{ width: WIDTH * SCALE, height: HEIGHT * SCALE, marginLeft: -WIDTH }}
    />
  );
};

export default ClickMarker;
