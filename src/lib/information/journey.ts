import { ZoneId } from '@/lib/world/zones';
import { dtTerminalPreview, Preview } from './experience';
import { Photo, photos } from './photos';

/** The chapters the home page walks through before the full list of roles. */
export interface Chapter {
  /** Matches an entry in experience.ts. */
  experienceId: string;
  zone: ZoneId;
  side: 'left' | 'right';
  status: string;
  title: string;
  role: string;
  body: string;
  points?: string[];
  photo?: Photo;
  preview?: Preview;
  link?: { label: string; href: string };
}

export const chapters: Chapter[] = [
  {
    experienceId: '7',
    zone: 'tower',
    side: 'left',
    status: 'Day job',
    title: 'Rohde & Schwarz',
    role: 'Technical Sales / Application Engineer',
    photo: photos.work,
    body: 'Signals are invisible until something goes wrong with them. My job is to understand what a customer is trying to measure, then help them measure it.',
    points: [
      'Turn technical requirements into setups that work on the bench',
      'Translate between engineers and the people who need the answer',
      'Learn first-hand where good technology meets messy reality',
    ],
  },
  {
    experienceId: '6',
    zone: 'keep',
    side: 'right',
    status: 'Head developer',
    title: 'DT Terminal',
    role: 'Web, iOS and Android',
    body: 'A trading platform with live charts, a journal, a tick-level backtester and trade replay. I lead the development, from the charting engine room to the app in your pocket.',
    preview: dtTerminalPreview,
    link: { label: 'Visit DT Terminal', href: 'https://www.thedtterminal.com' },
  },
  {
    experienceId: '5',
    zone: 'academy',
    side: 'left',
    status: 'Client work',
    title: 'Good School Learning Hub',
    role: 'CRM Developer',
    photo: { src: '/web/good-school-logo.webp', caption: 'Good School Learning Hub logo', fit: 'contain' },
    body: 'A CRM tool for a tuition centre. The interesting part was never the database. It was learning how the centre really runs, and building around that.',
    points: [
      'Shaped around how the centre works day to day',
      'Software for people who would rather be teaching',
    ],
  },
];

/** Lights up word by word at the frontier. Text between asterisks is highlighted. */
export const belief =
  'AI makes building almost any software easy. What sets us apart is how we connect it to *real life,* the *business ideas* behind it, and most of all our *creativity.* The only limit is our *imagination* and the prompts we give.';
