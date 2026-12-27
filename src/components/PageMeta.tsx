import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { findPage, pageUrl, SITE_URL } from '@/lib/seo';

/** Keeps the tab title and search tags right while moving between pages. The first load gets them from the build. */
const PageMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = findPage(pathname);
    document.title = page?.title ?? 'Page not found | Ng Hong Ray';
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', page ? pageUrl(page) : SITE_URL + pathname);
    if (page) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
      return;
    }
    // An address with nothing at it should stay out of search results.
    const robots = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' });
    document.head.append(robots);
    return () => robots.remove();
  }, [pathname]);

  return null;
};

export default PageMeta;
