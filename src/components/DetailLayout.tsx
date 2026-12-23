import { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ZoneId } from '@/lib/world/zones';
import ContactSection from './ContactSection';
import Stage from './world/Stage';

interface DetailLayoutProps {
  zone: ZoneId;
  back: { to: string; label: string };
  children: ReactNode;
}

/** Shared frame for the experience and project detail pages. */
const DetailLayout = ({ zone, back, children }: DetailLayoutProps) => (
  <>
    <Stage zone={zone} className="min-h-[100svh]">
      <div className="mx-auto max-w-4xl px-4 pt-24 sm:px-6">
        <Link to={back.to} className="pixel-button pixel-button-quiet mb-7">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />{back.label}
        </Link>
        <article className="pixel-panel p-5 sm:p-8">{children}</article>
      </div>
    </Stage>
    <ContactSection />
  </>
);

export const BulletList = ({ items }: { items: string[] }) => (
  <ul className="mt-3 space-y-3">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-3 leading-relaxed text-muted-foreground">
        <span className="mt-[0.5em] h-2.5 w-2.5 shrink-0 rotate-45 bg-highlight" aria-hidden="true" />
        {item}
      </li>
    ))}
  </ul>
);

export const TagList = ({ items }: { items: string[] }) => (
  <ul className="mt-3 flex flex-wrap gap-2">
    {items.map((item) => <li key={item} className="tag">{item}</li>)}
  </ul>
);

export default DetailLayout;
