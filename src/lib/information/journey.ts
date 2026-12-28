import { ZoneId } from '@/lib/world/zones';
import { Clip, dtTerminalClip, dtTerminalStats, goodSchoolStats, Stat } from './experience';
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
  /** A pixel-art logo, shown straight and at a whole-number scale. */
  logo?: string;
  clip?: Clip;
  stats?: Stat[];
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
    status: 'Lead founding engineer',
    title: 'DT Terminal',
    role: 'Web, iOS and Android',
    logo: '/DT-Terminal_Logo.png',
    body: 'A trading platform with live charts, a journal and a backtester. I work across web, mobile and charts, and lead a small team of developers.',
    clip: dtTerminalClip,
    stats: dtTerminalStats,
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
    body: 'I approached this tuition centre myself, and replaced its long, cumbersome Excel system with a CRM its admins find easy to use.',
    stats: goodSchoolStats,
    points: [
      'PayNow payments, automated emails and professional invoices',
      'Student, parent and salary management in one place',
      'Accounts for parents and teachers to view classes',
    ],
  },
];

/** Lights up word by word at the frontier. Text between asterisks is highlighted. */
export const belief =
  'AI makes building almost any software easy. What sets us apart is how we connect it to *real life,* the *business ideas* behind it, and most of all our *creativity.* The only limit is our *imagination* and the prompts we give.';
