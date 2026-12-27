import { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { ZoneId } from '@/lib/world/zones';

interface StageProps {
  id?: string;
  zone: ZoneId;
  /** Where the zone's landmark should sit on wide screens, 0 (left) to 1 (right). */
  focus?: number;
  /** Phones only: screen heights of open scenery before the card, with the landmark centred in it. */
  gapBefore?: number;
  /** Phones only: the open scenery comes after the content instead. */
  gapAfter?: boolean;
  className?: string;
  children: ReactNode;
}

/** A page section staged in front of one zone. Empty space lets clicks reach the realm. */
const Stage = ({ id, zone, focus = 0.5, gapBefore, gapAfter, className, children }: StageProps) => (
  <section
    id={id}
    data-zone={zone}
    data-focus={focus}
    data-gap-before={gapBefore}
    data-gap-after={gapAfter}
    className={cn('stage', className)}
    style={gapBefore ? { '--gap': gapBefore } as CSSProperties : undefined}
  >
    {children}
  </section>
);

export default Stage;
