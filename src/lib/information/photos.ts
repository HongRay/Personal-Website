export type Badge = 'bicycle' | 'kayak' | 'controller' | 'glacier' | 'tree';

export interface Photo {
  /** Square picture for the frame. Leave out to show the pixel king instead. */
  src?: string;
  /** The whole photo, opened by pressing the frame. */
  full?: string;
  alt?: string;
  caption: string;
  place?: string;
  /** Pixel stamp on the corner of the print. */
  badge?: Badge;
  fit?: 'cover' | 'contain';
}

/** Every photo slot on the site. The files are in public/web. */
export const photos = {
  portrait: { src: '/web/profile.webp', caption: 'Me at Half Dome' },
  team: { src: '/web/iex-card.webp', caption: 'Farm-to-fork with the team' },
  setup: { caption: 'Me, in this world' },
  glacier: {
    src: '/web/glacier-thumb.webp', full: '/web/glacier.webp', badge: 'glacier',
    alt: 'Hong Ray and his girlfriend in sunglasses and hiking gear in front of a blue ice wall', caption: 'Us on the ice',
  },
  cycling: {
    src: '/web/cycling-thumb.webp', full: '/web/cycling.webp', badge: 'bicycle',
    alt: 'Hong Ray and two friends on road bikes at night', caption: 'Night ride with friends',
  },
  hiking: {
    src: '/web/hiking-thumb.webp', full: '/web/hiking.webp', badge: 'tree',
    alt: 'Hong Ray and three others looking down at the camera beneath a tall mossy tree', caption: 'Hiking in New Zealand', place: 'Fiordland National Park',
  },
  kayaking: {
    src: '/web/kayaking-thumb.webp', full: '/web/kayaking.webp', badge: 'kayak',
    alt: 'Hong Ray and two friends in kayaks and life jackets', caption: 'Kayaking with friends', place: 'Squamish, Canada',
  },
  gaming: {
    src: '/web/gaming-thumb.webp', full: '/web/gaming.webp', badge: 'controller',
    alt: 'Hong Ray in a headset, holding up a gold game controller', caption: 'Player one, ready',
  },
  work: {
    src: '/web/work-thumb.webp', full: '/web/work.webp',
    alt: 'Hong Ray with eight colleagues at Rohde & Schwarz', caption: 'At Rohde & Schwarz',
  },
} satisfies Record<string, Photo>;
