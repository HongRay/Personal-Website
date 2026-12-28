import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { isHomePath, SECTION_PATHS, trimPath } from '@/lib/sections';

/** The menu address for where the reader is: the last menu section they reached on the home page, or the page itself. */
export function useCurrentSection() {
  const path = trimPath(useLocation().pathname);
  const home = isHomePath(path);
  const [section, setSection] = useState('/');

  useEffect(() => {
    if (!home) return;
    const reached = new Set<string>();
    // The watched area runs from far above the screen down to its middle, so a section counts from the moment it gets there.
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) reached.add(target.id);
        else reached.delete(target.id);
      }
      const latest = Object.entries(SECTION_PATHS).filter(([, id]) => reached.has(id)).pop();
      setSection(latest?.[0] ?? '/');
    }, { rootMargin: '1000000px 0px -50% 0px' });
    for (const id of Object.values(SECTION_PATHS)) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => {
      observer.disconnect();
      setSection('/');
    };
  }, [home]);

  return home ? section : path;
}
