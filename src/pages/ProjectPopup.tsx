import { useLocation, useParams } from 'react-router-dom';
import DetailLayout, { BulletList, TagList } from '@/components/DetailLayout';
import ProjectCarousel from '@/components/ProjectCarousel';
import { projectPopUpDetails } from '@/lib/information/project';

const ProjectPopup = () => {
  const { state } = useLocation();
  const { id } = useParams<{ id: string }>();
  const project = projectPopUpDetails.find((proj) => proj.id === id);
  const back = state?.fromIndex
    ? { to: '/#project-cards', label: 'Back to home' }
    : { to: '/projects', label: 'Back to projects' };

  if (!project) {
    return (
      <DetailLayout zone="village" back={back}>
        <h1 className="font-display text-4xl">No such quest</h1>
      </DetailLayout>
    );
  }

  return (
    <DetailLayout zone="village" back={back}>
      <ProjectCarousel images={project.image} />
      <h1 className="mt-4 font-display text-3xl sm:text-4xl">{project.title}</h1>
      <p className="mt-5 whitespace-pre-line leading-relaxed text-muted-foreground">{project.description}</p>
      {project.achievements.length > 0 && (
        <>
          <h2 className="mt-8 font-display text-2xl">What came of it</h2>
          <BulletList items={project.achievements} />
        </>
      )}
      <h2 className="mt-8 font-display text-2xl">Skills used</h2>
      <TagList items={project.technologies} />
    </DetailLayout>
  );
};

export default ProjectPopup;
