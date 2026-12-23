import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { ZoneId } from '@/lib/world/zones';

interface StageProps {
  id?: string;
  zone: ZoneId;
  /** Where the zone's landmark should sit on wide screens, 0 (left) to 1 (right). */
  focus?: number;
  className?: string;
  children: ReactNode;
}

/** A page section staged in front of one zone. Empty space lets clicks reach the realm. */
const Stage = ({ id, zone, focus = 0.5, className, children }: StageProps) => (
  <section id={id} data-zone={zone} data-focus={focus} className={cn('stage', className)}>
    {children}
  </section>
);

export default Stage;
