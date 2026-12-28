import { useEffect, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { RESUME_PATH } from '@/lib/configs';
import { useCurrentSection } from '@/hooks/use-current-section';
import DarkModeToggleButton from './ui/DarkModeToggle';

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Skills', path: '/skills' },
  { name: 'Projects', path: '/projects' },
  { name: 'Experience', path: '/experience' },
];

const Navigation = () => {
  const { key } = useLocation();
  const current = useCurrentSection();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => setIsOpen(false), [key]);

  const links = navItems.map((item) => (
    <Link
      key={item.path}
      to={item.path}
      aria-current={current === item.path ? 'location' : undefined}
      className="px-3 py-2 font-medium hover:bg-muted aria-[current=location]:text-highlight"
    >
      {item.name}
    </Link>
  ));

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-4 border-border bg-card text-card-foreground">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="font-display text-2xl font-bold">Hong Ray</Link>
        <div className="hidden items-center md:flex">{links}</div>
        <div className="flex items-center gap-3">
          <a href={RESUME_PATH} download className="hidden items-center gap-2 px-2 py-2 font-medium hover:bg-muted sm:flex">
            <Download className="h-4 w-4" aria-hidden="true" />Resume
          </a>
          <DarkModeToggleButton />
          <button
            type="button"
            className="grid h-11 w-11 place-items-center md:hidden"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
      {isOpen && (
        <div id="mobile-menu" className="flex flex-col border-t-4 border-border p-2 text-lg md:hidden">
          {links}
          <a href={RESUME_PATH} download className="px-3 py-2 font-medium">Resume</a>
        </div>
      )}
    </header>
  );
};

export default Navigation;
