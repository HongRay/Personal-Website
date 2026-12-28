import { Download, Github, Linkedin, Mail } from 'lucide-react';
import { EMAIL_LINK, GITHUB_LINK, LINKEDIN_LINK, RESUME_PATH } from '@/lib/configs';
import CursorToggle from './CursorToggle';
import Stage from './world/Stage';

const ContactSection = () => (
  <Stage id="contact" zone="camp" focus={0.85} className="min-h-[100svh]">
    <div className="mx-auto flex max-w-3xl flex-col items-center px-5 pt-[24svh] text-center sm:pt-[16svh]">
      <h2 className="world-text font-display text-5xl font-bold sm:text-7xl">Pull up a log</h2>
      <p className="world-text mt-4 max-w-xl text-lg font-medium sm:text-xl">
        If you're building something where software meets the real world, I'd like to hear about it.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <a href={EMAIL_LINK} className="pixel-button"><Mail className="h-5 w-5" aria-hidden="true" />Email</a>
        <a href={LINKEDIN_LINK} target="_blank" rel="noopener noreferrer" className="pixel-button pixel-button-quiet">
          <Linkedin className="h-5 w-5" aria-hidden="true" />LinkedIn
        </a>
        <a href={GITHUB_LINK} target="_blank" rel="noopener noreferrer" className="pixel-button pixel-button-quiet">
          <Github className="h-5 w-5" aria-hidden="true" />GitHub
        </a>
        <a href={RESUME_PATH} download className="pixel-button pixel-button-quiet">
          <Download className="h-5 w-5" aria-hidden="true" />Resume
        </a>
      </div>
    </div>
    <p className="world-label absolute inset-x-0 bottom-20 px-5 text-center text-xs font-medium leading-tight sm:bottom-14 sm:text-base">
      Everything on this page was made with the help of Claude and ChatGPT.
      <br />
      Pixel effects from{' '}
      <a href="https://github.com/patch-gg/pixelfx" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">pixelfx</a><span className="hidden sm:inline">, with work by Sprite Fusion and Hollow Crown</span>.{' '}
      <a href="/credits.txt" target="_blank" className="underline underline-offset-2">All credits</a>
      <CursorToggle />
    </p>
  </Stage>
);

export default ContactSection;
