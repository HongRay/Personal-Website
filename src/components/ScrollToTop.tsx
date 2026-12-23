import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Starts each page at the top, or at the section named in the link. Following a
 * link within the same page glides there, so Home walks back to the beginning.
 */
const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;
    // "auto" follows the stylesheet, which is smooth unless reduced motion is on.
    const behavior: ScrollBehavior = samePage ? 'auto' : 'instant';
    const section = hash && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView({ behavior });
    else window.scrollTo({ top: 0, behavior });
  }, [pathname, hash, key]);

  return null;
};

export default ScrollToTop;
