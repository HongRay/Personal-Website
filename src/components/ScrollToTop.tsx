import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { isHomePath, SECTION_PATHS, trimPath } from '@/lib/sections';
import { WIDE_SCREEN } from '@/lib/world/camera';

/** An element's resting place on the page. Unlike its box on screen, this leaves out the moves that scrolling animates. */
const restingTop = (element: HTMLElement) => {
  let top = -parseFloat(getComputedStyle(element).scrollMarginTop);
  for (let el: Element | null = element; el instanceof HTMLElement; el = el.offsetParent) top += el.offsetTop;
  return top;
};

/** Where a link leads: the section in its hash or path. On phones a path goes past the open scenery, to the section's card. */
const findTarget = (path: string, hash: string) => {
  if (hash) return document.getElementById(hash.slice(1));
  const section = document.getElementById(SECTION_PATHS[path] ?? '');
  return window.innerWidth < WIDE_SCREEN ? section?.querySelector<HTMLElement>('.pixel-panel') : section;
};

/**
 * Starts each page at the top, or at the section named in the link. Following a
 * link within the same page glides there, so Home walks back to the beginning.
 */
const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    const path = trimPath(pathname);
    const previous = previousPath.current;
    previousPath.current = path;
    const samePage = previous !== null && (previous === path || (isHomePath(previous) && isHomePath(path)));
    const target = findTarget(path, hash);
    // "auto" follows the stylesheet, which is smooth unless reduced motion is on.
    window.scrollTo({ top: target ? restingTop(target) : 0, behavior: samePage ? 'auto' : 'instant' });
  }, [pathname, hash, key]);

  return null;
};

export default ScrollToTop;
