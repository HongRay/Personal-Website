/** Addresses that open the home page at one of its sections, so scrolling on from there carries on through the story. */
export const SECTION_PATHS: Record<string, string> = {
  '/about': 'about',
  '/skills': 'skills',
  '/projects': 'projects',
  '/experience': 'experience',
};

export const isHomePath = (path: string) => path === '/' || path in SECTION_PATHS;

/** React Router treats /about/ and /about as the same page. */
export const trimPath = (path: string) => path.replace(/\/+$/, '') || '/';
