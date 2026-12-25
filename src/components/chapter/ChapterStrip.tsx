import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { ZoneId } from '@/lib/world/zones';
import { STRIP_HEIGHT, STRIPS } from './strips';

/** Screen pixels per art pixel, close to the realm behind it. */
const SCALE = 3;
const FRAME_MS = 100;

/** The themed screen along the top of a chapter panel. Pure decoration. */
const ChapterStrip = ({ zone }: { zone: ZoneId }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const paint = STRIPS[zone];

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !paint) return;
    let timer = 0;
    // One second in, every strip already makes a good still picture.
    let time = 1;
    const draw = () => paint(ctx, canvas.width, time);
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };

    const fit = new ResizeObserver(([entry]) => {
      canvas.width = Math.max(1, Math.ceil(entry.contentRect.width / SCALE));
      canvas.style.width = `${canvas.width * SCALE}px`;
      draw();
    });
    fit.observe(canvas.parentElement!);

    // Only the panel on screen is worth redrawing.
    const watch = new IntersectionObserver(([entry]) => {
      stop();
      if (entry.isIntersecting && !reduced) {
        timer = window.setInterval(() => {
          time += FRAME_MS / 1000;
          draw();
        }, FRAME_MS);
      }
    });
    watch.observe(canvas.parentElement!);

    return () => {
      stop();
      fit.disconnect();
      watch.disconnect();
    };
  }, [paint, reduced]);

  if (!paint) return null;
  return (
    <div className="chapter-strip" style={{ height: STRIP_HEIGHT * SCALE }} aria-hidden="true">
      <canvas ref={canvasRef} height={STRIP_HEIGHT} className="block max-w-none" style={{ height: STRIP_HEIGHT * SCALE }} />
    </div>
  );
};

export default ChapterStrip;
