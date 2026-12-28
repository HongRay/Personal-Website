// The build reads this file too (see vite.config.ts), so its imports are relative.
import { experiencesDetails } from './information/experience';
import { projectPopUpDetails } from './information/project';

export const SITE_URL = 'https://www.nghongray.com';
const NAME = 'Ng Hong Ray';
const SHARE_IMAGE = `${SITE_URL}/web/share.jpg`;

export interface PageInfo {
  path: string;
  title: string;
  description: string;
}

/** Search results show about this many characters. */
const DESCRIPTION_LENGTH = 155;

const shorten = (text: string) => {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= DESCRIPTION_LENGTH) return line;
  const cut = line.slice(0, DESCRIPTION_LENGTH - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`;
};

/** Every page worth finding in a search. The sitemap and each page's own tags come from this list. */
export const PAGES: PageInfo[] = [
  {
    path: '/',
    title: `${NAME} | Portfolio`,
    description: `${NAME}: application engineer at Rohde & Schwarz and lead founding engineer of DT Terminal. An interactive pixel-art portfolio.`,
  },
  {
    path: '/about',
    title: `About | ${NAME}`,
    description: `${NAME} studied Computer Science at NUS and NUS College, and works across test and measurement, a trading platform and software for clients.`,
  },
  {
    path: '/skills',
    title: `Skills | ${NAME}`,
    description: `The languages, frameworks and tools ${NAME} has worked with, from React and TypeScript to Python, Go, Docker and PostgreSQL.`,
  },
  {
    path: '/projects',
    title: `Projects | ${NAME}`,
    description: `University and personal projects by ${NAME}: an API gateway for the NUS-TikTok Orbital Project, HeadCount and a farm-to-fork programme.`,
  },
  {
    path: '/experience',
    title: `Experience | ${NAME}`,
    description: `Every role ${NAME} has held, including Rohde & Schwarz, DT Terminal, Good School Learning Hub and Phillip Capital Management.`,
  },
  ...experiencesDetails.map(({ id, title, company, description }) => ({
    path: `/experience/${id}`,
    title: `${title} at ${company} | ${NAME}`,
    description: shorten(description),
  })),
  ...projectPopUpDetails.map(({ id, title, description }) => ({
    path: `/projects/${id}`,
    title: `${title} | ${NAME}`,
    description: shorten(description),
  })),
];

export const findPage = (path: string) => PAGES.find((page) => page.path === (path.replace(/\/+$/, '') || '/'));

export const pageUrl = ({ path }: PageInfo) => SITE_URL + path;

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The tags that differ between pages, as HTML. */
export const headTags = (page: PageInfo) => {
  const title = escape(page.title);
  const description = escape(page.description);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${pageUrl(page)}" />`,
    `<meta property="og:url" content="${pageUrl(page)}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${SHARE_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Hong Ray's pixel-art portfolio, with a castle, slimes and a hot air balloon" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${SHARE_IMAGE}" />`,
  ].join('\n  ');
};

export const sitemap = () => [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...PAGES.map((page) => `  <url><loc>${pageUrl(page)}</loc></url>`),
  '</urlset>',
  '',
].join('\n');
