import { Calendar, ExternalLink, MapPin } from 'lucide-react';
import { useLocation, useParams } from 'react-router-dom';
import DetailLayout, { BulletList, TagList } from '@/components/DetailLayout';
import Recording from '@/components/Recording';
import SitePreview from '@/components/SitePreview';
import StatTiles from '@/components/StatTiles';
import { experiencesDetails } from '@/lib/information/experience';
import { chapters } from '@/lib/information/journey';

const ExperienceDetail = () => {
  const { state } = useLocation();
  const { id } = useParams<{ id: string }>();
  const experience = experiencesDetails.find((exp) => exp.id === id);
  const back = state?.fromIndex
    ? { to: '/#experience-cards', label: 'Back to home' }
    : { to: '/experience', label: 'Back to experience' };

  if (!experience) {
    return (
      <DetailLayout zone="village" back={back}>
        <h1 className="font-display text-4xl">That card isn't in the deck</h1>
      </DetailLayout>
    );
  }

  return (
    <DetailLayout zone={chapters.find((chapter) => chapter.experienceId === id)?.zone ?? 'village'} back={back}>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
        {experience.logo && (
          <img src={experience.logo} alt="" className={experience.logoOnDark ? 'pixel-logo' : 'h-24 w-24 border-4 border-border bg-white object-contain p-2'} />
        )}
        <div>
          <h1 className="font-display text-3xl leading-tight sm:text-4xl">{experience.title}</h1>
          <p className="mt-1 text-xl font-medium">{experience.company}</p>
          <div className="mt-2 flex flex-wrap gap-4 text-muted-foreground">
            {experience.duration && (
              <span className="flex items-center gap-2"><Calendar className="h-4 w-4" aria-hidden="true" />{experience.duration}</span>
            )}
            {experience.location && (
              <span className="flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden="true" />{experience.location}</span>
            )}
          </div>
        </div>
      </header>

      <p className="mt-7 whitespace-pre-line leading-relaxed text-muted-foreground">{experience.description}</p>
      {experience.clip && <Recording clip={experience.clip} className="mt-6" />}
      {experience.stats && <StatTiles stats={experience.stats} className="mt-6" />}

      {experience.achievements && (
        <>
          <h2 className="mt-8 font-display text-2xl">What I did</h2>
          <BulletList items={experience.achievements} />
        </>
      )}

      {experience.preview && <SitePreview preview={experience.preview} className="mt-6" />}
      {experience.link && (
        <a href={experience.link.href} target="_blank" rel="noopener noreferrer" className="pixel-button mt-6">
          {experience.link.label}<ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      )}

      <h2 className="mt-8 font-display text-2xl">Skills used</h2>
      <TagList items={experience.skills} />

      {experience.projects?.map((project) => (
        <section key={project.name} className="mt-8 border-t-4 border-border pt-6">
          <h2 className="font-display text-2xl">{project.name}</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">{project.description}</p>
          <TagList items={project.technologies} />
        </section>
      ))}
    </DetailLayout>
  );
};

export default ExperienceDetail;
