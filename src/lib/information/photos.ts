export interface Photo {
  /** Leave out until there is a real photo; the pixel king stands in for it. */
  src?: string;
  caption: string;
  fit?: 'cover' | 'contain';
}

/**
 * Every photo slot on the site. To fill one, put the file in public/web and add
 * its path, for example: src: '/web/kayaking.webp'.
 */
export const photos = {
  portrait: { src: '/web/profile.webp', caption: 'Me at Half Dome' },
  team: { src: '/web/iex-card.webp', caption: 'Farm-to-fork with the team' },
  setup: { caption: 'Me at my desk' },
  cycling: { caption: 'Me, cycling' },
  hiking: { caption: 'Me, hiking' },
  kayaking: { caption: 'Me, kayaking' },
  gaming: { caption: 'Me, gaming' },
  work: { caption: 'Me at work' },
} satisfies Record<string, Photo>;
