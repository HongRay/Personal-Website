import { photos } from '@/lib/information/photos';
import PhotoFrame from './PhotoFrame';
import Stage from './world/Stage';

const hobbies = [photos.cycling, photos.hiking, photos.kayaking, photos.gaming];
const ANGLES = [-3, 2, -2, 3];

const AboutSection = () => (
  <Stage id="about" zone="wilds" focus={0.25} gapBefore={1.2} className="min-h-[130svh]">
    <div className="stage-panel stage-panel-right">
      <article className="pixel-panel rise scroll-mt-24 p-5 sm:p-7">
        <div className="flex items-center gap-5">
          <img
            src="/web/profile.webp"
            alt="Hong Ray in front of Half Dome in Yosemite"
            width={560}
            height={560}
            className="h-28 w-28 shrink-0 border-4 border-highlight object-cover sm:h-36 sm:w-36"
          />
          <h2 className="font-display text-2xl leading-tight sm:text-4xl">I like software that leaves the screen</h2>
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
        <div className="mt-7 grid grid-cols-2 gap-x-7 gap-y-6 pr-2">
          {hobbies.map((photo, i) => <PhotoFrame key={photo.caption} photo={photo} angle={ANGLES[i]} />)}
        </div>
      </article>
    </div>
  </Stage>
);

export default AboutSection;
