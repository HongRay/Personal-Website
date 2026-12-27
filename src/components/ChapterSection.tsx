import { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Chapter } from '@/lib/information/journey';
import ChapterStrip from './chapter/ChapterStrip';
import PhotoFrame from './PhotoFrame';
import Recording from './Recording';
import StatTiles from './StatTiles';
import Stage from './world/Stage';

/** One pinned story panel. The landmark beside it comes alive as the reader scrolls. */
const ChapterSection = ({ chapter }: { chapter: Chapter }) => {
  const onLeft = chapter.side === 'left';
  return (
    <Stage id={chapter.zone} zone={chapter.zone} focus={onLeft ? 0.74 : 0.26} gapBefore={1.9} className="lg:min-h-[170svh]">
      <div className={`stage-panel stage-panel-pinned ${onLeft ? 'stage-panel-left' : 'stage-panel-right'}`}>
        <article data-theme={chapter.zone} className="pixel-panel chapter-panel rise">
          <ChapterStrip zone={chapter.zone} />
          <div className="chapter-body">
            <header className="flex items-start justify-between gap-5">
              <div>
                <p className="font-semibold text-highlight">{chapter.status}</p>
                <h2 className="mt-1 font-display text-4xl leading-none sm:text-5xl">{chapter.title}</h2>
                <p className="mt-2 text-lg font-medium">{chapter.role}</p>
              </div>
              {chapter.photo && <PhotoFrame photo={chapter.photo} angle={3} className="w-28 shrink-0 sm:w-36" />}
              {chapter.logo && <img src={chapter.logo} alt={`${chapter.title} logo`} width={120} height={120} className="pixel-logo" />}
            </header>
            {chapter.clip && <Recording clip={chapter.clip} className="mt-4" />}
            {chapter.stats && <StatTiles stats={chapter.stats} className="mt-4" />}
            <p className="mt-4 leading-relaxed text-muted-foreground">{chapter.body}</p>
            {chapter.points && <ul className="mt-4 space-y-2">
              {chapter.points.map((point, i) => (
                <li key={point} className="step flex items-start gap-3" style={{ '--i': i } as CSSProperties}>
                  <span className="chapter-bullet" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>}
            <div className="mt-5 flex flex-wrap gap-3">
              {chapter.link && (
                <a href={chapter.link.href} target="_blank" rel="noopener noreferrer" className="pixel-button">
                  {chapter.link.label}
                </a>
              )}
              <Link to={`/experience/${chapter.experienceId}`} state={{ fromIndex: true }} className="pixel-button pixel-button-quiet">
                Read more
              </Link>
            </div>
          </div>
        </article>
      </div>
    </Stage>
  );
};

export default ChapterSection;
