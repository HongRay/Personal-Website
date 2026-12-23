import { useState } from 'react';
import { Preview } from '@/lib/information/experience';
import { cn } from '@/lib/utils';

/** Screenshots of a live site in a small browser window. */
const SitePreview = ({ preview, className }: { preview: Preview; className?: string }) => {
  const [active, setActive] = useState(0);
  const shot = preview.shots[active];

  return (
    <div className={cn('border-4 border-border', className)}>
      <div className="flex items-center gap-1 border-b-4 border-border bg-muted px-2">
        {preview.shots.map((option, i) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className="px-3 py-1.5 text-sm font-medium aria-pressed:bg-card aria-pressed:text-highlight"
          >
            {option.label}
          </button>
        ))}
        <span className="ml-auto truncate text-xs text-muted-foreground">{new URL(preview.href).host}</span>
      </div>
      <a href={preview.href} target="_blank" rel="noopener noreferrer" className="block">
        <img src={shot.src} alt={shot.alt} width={1200} height={612} loading="lazy" className="h-auto w-full" />
      </a>
    </div>
  );
};

export default SitePreview;
