import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Starts each page at the top, unless the link points at a section. */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const section = hash && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
