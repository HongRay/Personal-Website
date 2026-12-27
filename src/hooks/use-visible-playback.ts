import { RefObject, useEffect, useState } from 'react';

/** Plays a video only while it is on screen. With preload="none", nothing downloads until then either. */
export function useVisiblePlayback(videoRef: RefObject<HTMLVideoElement>, wanted: boolean) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    watch.observe(videoRef.current!);
    return () => watch.disconnect();
  }, [videoRef]);

  useEffect(() => {
    if (wanted && visible) videoRef.current?.play().catch(() => {});
    else videoRef.current?.pause();
  }, [videoRef, wanted, visible]);
}
