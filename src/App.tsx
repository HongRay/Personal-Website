import { Analytics } from '@vercel/analytics/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navigation from './components/Navigation';
import PageMeta from './components/PageMeta';
import ScrollToTop from './components/ScrollToTop';
import RealmHud from './components/world/RealmHud';
import SkyProvider from './components/world/SkyProvider';
import WorldProvider from './components/world/WorldProvider';
import About from './pages/About';
import Experience from './pages/Experience';
import ExperienceDetail from './pages/ExperienceDetail';
import Index from './pages/Index';
import NotFound from './pages/NotFound';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectPopup';
import Skills from './pages/Skills';

const App = () => (
  <SkyProvider>
    <Analytics />
    <BrowserRouter>
      <PageMeta />
      <ScrollToTop />
      <WorldProvider>
        <a href="#content" className="skip-link">Skip to content</a>
        <Navigation />
        <main id="content" className="world-content">
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/experience/:id" element={<ExperienceDetail />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <RealmHud />
      </WorldProvider>
    </BrowserRouter>
  </SkyProvider>
);

export default App;
