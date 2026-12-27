import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { Clip } from '@/lib/information/experience';
import { cn } from '@/lib/utils';

/** A silent screen recording on a little terminal monitor. It downloads and plays only while it can be seen. */
const Recording = ({ clip, className }: { clip: Clip; className?: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const [wanted, setWanted] = useState(!reducedMotion);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    watch.observe(videoRef.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (wanted && visible) videoRef.current?.play().catch(() => {});
    else videoRef.current?.pause();
  }, [wanted, visible]);

  const Icon = wanted ? Pause : Play;
  return (
    <figure className={cn('recording', className)}>
      <figcaption className="recording-bar">
        <span className="recording-eyes" aria-hidden="true" />
        <span className="truncate">{clip.title}</span>
        <button
          type="button"
          onClick={() => setWanted(!wanted)}
          className="ml-auto grid h-7 w-9 shrink-0 place-items-center"
          aria-label={wanted ? 'Pause recording' : 'Play recording'}
        >
          <Icon className="h-4 w-4" fill="currentColor" aria-hidden="true" />
        </button>
      </figcaption>
      <video
        ref={videoRef}
        src={clip.src}
        poster={clip.poster}
        width={972}
        height={576}
        aria-label={clip.alt}
        muted
        loop
        playsInline
        preload="none"
      />
    </figure>
  );
};

export default Recording;
