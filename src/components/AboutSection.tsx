import { Bike, Headset, Mountain, Waves } from 'lucide-react';
import Stage from './world/Stage';

const interests = [
  { icon: Bike, title: 'Cycling', description: 'Trails and city routes' },
  { icon: Mountain, title: 'Hiking', description: 'Mountains and national parks' },
  { icon: Waves, title: 'Kayaking', description: 'Anywhere with open water' },
  { icon: Headset, title: 'Gaming', description: 'Fantasy worlds, with friends' },
];

const AboutSection = () => (
  <Stage id="about" zone="wilds" focus={0.25} className="min-h-[130svh]">
    <div className="stage-panel stage-panel-right">
      <article className="pixel-panel rise p-5 sm:p-7">
        <div className="flex items-center gap-5">
          <img
            src="/web/profile.webp"
            alt="Hong Ray in front of Half Dome in Yosemite"
            width={560}
            height={560}
            className="h-24 w-24 shrink-0 border-4 border-highlight object-cover sm:h-32 sm:w-32"
          />
          <h2 className="font-display text-3xl leading-tight sm:text-4xl">I like software that leaves the screen</h2>
        </div>
        <div className="mt-5 space-y-4 leading-relaxed text-muted-foreground">
          <p>
            I studied Computer Science at NUS and NUS College. These days I split my time between test and measurement
            equipment, a trading platform, and whatever I'm curious about that week.
          </p>
          <p>
            Away from the keyboard I'm outdoors, or deep in a fantasy game. I'm also learning <em>Deutsch</em>. I assumed it
            would be like picking up a programming language. It is not.
          </p>
        </div>
        <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {interests.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-center gap-3">
              <Icon className="h-6 w-6 shrink-0 text-highlight" aria-hidden="true" />
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-muted-foreground">{description}</span>
              </span>
            </li>
          ))}
        </ul>
      </article>
    </div>
  </Stage>
);

export default AboutSection;
