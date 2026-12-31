import { useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge, Photo } from '@/lib/information/photos';
import { KING_HEIGHT, KING_WIDTH, kingFrame } from '@/lib/world/king';
import { drawSwords, SWORD_REACH } from '@/lib/world/swords';
import { cn } from '@/lib/utils';
import Pixels from './world/Pixels';

const BADGES: Record<Badge, string[]> = {
  bicycle: ['............', '.......kkk..', '..kkk...r...', '...r....r...', '...rrrrrr...', '....r..rr...', '.kkkr.r.rkk.', 'k...krrk.r.k', 'k.rrrr.k.r.k', 'k...k..k...k', '.kkk....kkk.', '............'],
  kayak: ['....kkk.....', '...kCCCk....', 'yy.kCCCk....', 'yyk.kkk.....', '..kkbbb.....', '...bkkbb....', '...bbbkkk...', 'koooooooooyy', '.kooooooooyy', '..kkkkkkkk..', 'wbbwbbwbbwbb', 'bbbbbbbbbbbb'],
  controller: ['............', '..kkk..kkk..', '.kyyykkyyyk.', 'kyyyyyyyyyyk', 'kykyyyyyyryk', 'kkkkyyyyryrk', 'kykyyyyyyryk', 'kyyykkkkyyyk', 'kyyk....kyyk', '.kk......kk.', '............', '............'],
  glacier: ['....kk......', '...kwwk.....', '..kwwwwk....', '..kwwiwkkk..', '.kwwiiwkwwk.', '.kwiwiikwwwk', 'kwwiibiiwwik', 'kwiibbiiwiik', 'kiibbiibiibk', 'kibbiibbibbk', 'kkkkkkkkkkkk', '............'],
  tree: ['...kkkk.....', '..kggggkkk..', '.kggggkgggk.', 'kgggdkkggdgk', 'kgddktkddddk', '.kkttktkkkk.', '...kttttk...', '....kgttk...', '....kdgtk...', '...kttgttk..', '..kttktkttk.', '..kkkkkkkkk.'],
};

/** Pixel Hong Ray, for the frame with no photo in it. */
const KingPortrait = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.translate(SWORD_REACH, 0);
    drawSwords(ctx, 0);
    ctx.drawImage(kingFrame('idle', 0), -KING_WIDTH / 2, 0);
    ctx.restore();
  }, []);

  return (
    <canvas
      ref={ref}
      width={SWORD_REACH * 2}
      height={KING_HEIGHT}
      aria-hidden="true"
      className="h-full w-full bg-[#38468d] object-contain [image-rendering:pixelated]"
    />
  );
};

interface PhotoFrameProps {
  photo: Photo;
  /** Degrees the print hangs off straight. */
  angle?: number;
  /** A small print for the top of the page: it loads at once and wears a smaller badge. */
  small?: boolean;
  className?: string;
}

const PhotoFrame = ({ photo, angle = 0, small, className }: PhotoFrameProps) => {
  const { src, full, alt, caption, place, fit, badge } = photo;
  const picture = src ? (
    <img src={src} alt={alt ?? caption} loading={small ? 'eager' : 'lazy'} className={cn('h-full w-full', fit === 'contain' ? 'object-contain' : 'object-cover')} />
  ) : (
    <KingPortrait />
  );

  return (
    <figure className={cn('photo-frame', className)} style={{ rotate: `${angle}deg` }}>
      <div className="relative">
        {full ? (
          <Dialog>
            <DialogTrigger className="block aspect-square w-full overflow-hidden" aria-label={`Enlarge photo: ${alt ?? caption}`}>
              {picture}
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              className="w-max max-w-[min(94vw,64rem)] justify-items-center gap-2 border-4 border-[#141a3a] bg-white p-3 pt-12 text-[#141a3a]"
            >
              <img src={full} alt={alt ?? caption} className="max-h-[72svh] w-auto max-w-full object-contain" />
              <DialogTitle className="text-center text-base font-medium">{[caption, place].filter(Boolean).join(', ')}</DialogTitle>
            </DialogContent>
          </Dialog>
        ) : (
          <div className="aspect-square overflow-hidden">{picture}</div>
        )}
        {badge && (
          <span className={cn('photo-badge', small && '-right-4 bottom-0.5 h-8 w-8')} data-badge={badge}>
            <Pixels art={BADGES[badge]} className={small ? 'w-6' : 'w-9'} />
          </span>
        )}
      </div>
      <figcaption className="py-1 text-xs font-medium leading-tight">
        {caption}
        {place && <span className="block opacity-70">{place}</span>}
      </figcaption>
    </figure>
  );
};

export default PhotoFrame;
