import { useEffect, useRef } from 'react';
import { Photo } from '@/lib/information/photos';
import { KING_HEIGHT, KING_WIDTH, kingFrame } from '@/lib/world/king';
import { cn } from '@/lib/utils';

/** Pixel Hong Ray, standing in wherever there is no photo yet. */
const KingPortrait = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    ref.current?.getContext('2d')?.drawImage(kingFrame('cheer', 0), 0, 0);
  }, []);

  return (
    <canvas
      ref={ref}
      width={KING_WIDTH}
      height={KING_HEIGHT}
      aria-hidden="true"
      className="h-full w-full bg-[#8cc8f5] object-contain [image-rendering:pixelated]"
    />
  );
};

interface PhotoFrameProps {
  photo: Photo;
  /** Degrees the print hangs off straight. */
  angle?: number;
  className?: string;
}

const PhotoFrame = ({ photo, angle = 0, className }: PhotoFrameProps) => (
  <figure className={cn('photo-frame', className)} style={{ rotate: `${angle}deg` }}>
    <div className="aspect-square overflow-hidden">
      {photo.src ? (
        <img src={photo.src} alt={photo.caption} className={cn('h-full w-full', photo.fit === 'contain' ? 'object-contain' : 'object-cover')} />
      ) : (
        <KingPortrait />
      )}
    </div>
    <figcaption className="py-1 text-xs font-medium leading-tight">
      {photo.caption}
      {!photo.src && <span className="block opacity-70">photo coming soon</span>}
    </figcaption>
  </figure>
);

export default PhotoFrame;
