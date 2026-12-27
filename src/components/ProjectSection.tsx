import { CSSProperties, ReactNode, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { projectDetails } from '@/lib/information/project';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useVisiblePlayback } from '@/hooks/use-visible-playback';
import Stage from './world/Stage';

type Project = (typeof projectDetails)[number];

/** A silent clip. Its still image, saved beside it as a .webp, shows until it plays. */
const ProjectClip = ({ src }: { src: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  useVisiblePlayback(videoRef, !useReducedMotion());
  return <video ref={videoRef} src={src} poster={src.replace('.mp4', '.webp')} loop muted playsInline preload="none" className="project-media" />;
};

const ProjectLink = ({ project, fromIndex, children }: { project: Project; fromIndex: boolean; children: ReactNode }) => {
  const className = 'project-card pixel-panel group';
  return project.hasDetailPage ? (
    <Link to={`/projects/${project.id}`} state={{ fromIndex }} className={className}>{children}</Link>
  ) : (
    <a href={project.codeLink} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
  );
};

const ProjectSection = ({ isIndexPage = false }: { isIndexPage?: boolean }) => (
  <Stage id="projects" zone="village" gapBefore={1.9} className="min-h-[135svh]">
    <div className="mx-auto max-w-6xl px-4 pt-[16svh] sm:px-6">
      <div id="project-cards" className="pixel-panel rise mb-8 scroll-mt-24 inline-block px-5 py-4">
        <h2 className="font-display text-4xl sm:text-5xl">Side quests</h2>
        <p className="mt-1 text-muted-foreground">Projects from university and personal time.</p>
      </div>
      <div className="grid gap-7 md:grid-cols-3">
        {projectDetails.map((project, i) => (
          <div key={project.title} className="deal h-full" style={{ '--i': i } as CSSProperties}>
            <ProjectLink project={project} fromIndex={isIndexPage}>
              {project.image.endsWith('.mp4') ? (
                <ProjectClip src={project.image} />
              ) : (
                <img src={project.image} alt="" loading="lazy" className="project-media" />
              )}
              <div className="flex flex-1 flex-col p-5">
                <h3 className="flex items-start justify-between gap-2 font-display text-2xl leading-tight">
                  {project.title}
                  <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-highlight transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
                <ul className="mt-auto flex flex-wrap gap-2 pt-5">
                  {project.technologies.map((tech) => <li key={tech} className="tag">{tech}</li>)}
                </ul>
              </div>
            </ProjectLink>
          </div>
        ))}
      </div>
    </div>
  </Stage>
);

export default ProjectSection;
