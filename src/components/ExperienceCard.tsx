import { Link } from 'react-router-dom';
import { useTilt } from '@/hooks/use-tilt';
import { Experience } from '@/lib/information/experience';

const MAX_TAGS = 4;

/** A collectible card for one role. Current roles get the gold frame. */
const ExperienceCard = ({ experience, fromIndex }: { experience: Experience; fromIndex: boolean }) => {
  const tilt = useTilt<HTMLAnchorElement>();
  return (
    <Link
      to={`/experience/${experience.id}`}
      state={{ fromIndex }}
      className={`role-card ${experience.current ? 'role-card-gold' : ''}`}
      {...tilt}
    >
      <span className={`role-art ${experience.logoOnDark ? 'bg-[#0d0d0b]' : ''}`}>
        {experience.logo ? (
          <img src={experience.logo} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="font-display text-3xl leading-none text-[#254194]">{experience.company}</span>
        )}
      </span>
      <span className="role-banner">{experience.title}</span>
      <span className="flex flex-1 flex-col px-4 pb-4 pt-3">
        <span className="font-semibold">{experience.company}</span>
        {experience.duration && <span className="text-sm text-muted-foreground">{experience.duration}</span>}
        <span className="mt-2 line-clamp-4 text-sm leading-relaxed text-muted-foreground">{experience.description}</span>
        <span className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {experience.skills.slice(0, MAX_TAGS).map((skill) => <span key={skill} className="tag">{skill}</span>)}
        </span>
      </span>
    </Link>
  );
};

export default ExperienceCard;
