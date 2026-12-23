import AboutSection from '@/components/AboutSection';
import ChapterSection from '@/components/ChapterSection';
import ContactSection from '@/components/ContactSection';
import ExperienceSection from '@/components/ExperienceSection';
import FrontierSection from '@/components/FrontierSection';
import HeroSection from '@/components/HeroSection';
import ProjectSection from '@/components/ProjectSection';
import SkillsSection from '@/components/SkillsSection';
import { chapters } from '@/lib/information/journey';

const Index = () => (
  <>
    <HeroSection />
    <AboutSection />
    {chapters.map((chapter) => <ChapterSection key={chapter.zone} chapter={chapter} />)}
    <SkillsSection />
    <ProjectSection isIndexPage />
    <ExperienceSection isIndexPage />
    <FrontierSection />
    <ContactSection />
  </>
);

export default Index;
