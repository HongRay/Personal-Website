import { CSSProperties, useEffect, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { getMusic, MUSIC_SECONDS, seekMusic, setMusicPaused, setMusicVolume, watchMusic } from '@/lib/world/sound';
import Pixels from './Pixels';
import { useWorld } from './world-context';

const PLAY = ['kk........', 'kkkk......', 'kkkkkk....', 'kkkkkkkk..', 'kkkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkk..', 'kkkkkk....', 'kkkk......', 'kk........'];
const PAUSE = Array.from({ length: 10 }, () => '.kkk..kkk.');
const SPEAKER = ['....ff......', '...fff....f.', '..ffff.....f', 'ffffff..f..f', 'ffffff...f.f', 'ffffff...f.f', 'ffffff..f..f', '..ffff.....f', '...fff....f.', '....ff......'];
const MUTED = ['....ff......', '...fff......', '..ffff......', 'ffffff..f..f', 'ffffff...ff.', 'ffffff...ff.', 'ffffff..f..f', '..ffff......', '...fff......', '....ff......'];
const SLIME = ['...kkkk...', '.kkmmmmkk.', 'kmwwmmmmmk', 'kmmmmmmmmk', 'kmmkmmkmmk', 'kmmkmmkmmk', 'kMmmmmmmMk', '.kkkkkkkk.'];
const NOTE = ['...fffffff', '...fffffff', '...f.....f', '...f.....f', '...f.....f', '...f.....f', '.fff...fff', 'ffff..ffff', 'ffff..ffff', '.ff....ff.'];
const STEPS = [1, 2, 3, 4, 5];

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Play or pause, a slime that walks along the song, and a staircase for the volume. */
const MusicControls = ({ className }: { className: string }) => {
  const { soundOn, toggleSound } = useWorld();
  // The position changes several times a second, so it stays here and out of the world context.
  const [{ paused, volume, seconds }, setMusic] = useState(getMusic);
  useEffect(() => watchMusic(() => setMusic(getMusic())), []);
  const playing = soundOn && !paused;

  const toggle = () => {
    setMusicPaused(playing);
    if (!soundOn) toggleSound();
  };

  return (
    <div role="group" aria-label="Music player" className={`music-player ${className}`}>
      <button type="button" onClick={toggle} className="music-key" aria-label={playing ? 'Pause music' : 'Play music'}>
        <Pixels art={playing ? PAUSE : PLAY} className="w-4" />
      </button>
      <div className="music-song" style={{ '--played': Math.min(1, seconds / MUSIC_SECONDS) } as CSSProperties}>
        <span className="music-track" />
        <span className="music-slime">
          <Pixels art={SLIME} className={`w-5 ${playing ? 'animate-hop' : ''}`} />
        </span>
        <input
          type="range"
          min={0}
          max={MUSIC_SECONDS}
          step={5}
          value={seconds}
          disabled={!soundOn}
          onChange={(event) => seekMusic(Number(event.target.value))}
          aria-label="Song position"
          aria-valuetext={`${clock(Math.round(seconds / 5) * 5)} of ${clock(MUSIC_SECONDS)}`}
        />
      </div>
      <p className="music-time">{clock(seconds)} / {clock(MUSIC_SECONDS)}</p>
      <div className="music-volume" title="Music volume">
        <Pixels art={volume ? SPEAKER : MUTED} className="w-6 shrink-0" />
        <div className="music-stairs">
          {STEPS.map((step) => (
            <span key={step} style={{ height: `${step * 20}%` }} data-on={volume * STEPS.length > step - 1} />
          ))}
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(event) => setMusicVolume(Number(event.target.value))}
            aria-label="Music volume"
            aria-valuetext={`${Math.round(volume * 100)}%`}
          />
        </div>
      </div>
    </div>
  );
};

/** Sits in the status bar on wide screens, and folds into one button on smaller ones. */
const MusicPlayer = () => (
  <>
    <MusicControls className="music-player-inline" />
    <Popover>
      <PopoverTrigger className="hud-button xl:hidden" aria-label="Music player">
        <Pixels art={NOTE} className="w-5" />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={14}
        collisionPadding={16}
        aria-label="Music player"
        className="w-[min(17.5rem,calc(100vw-2rem))] border-4 border-border bg-card p-3 text-card-foreground xl:hidden"
      >
        <p className="mb-2 font-display text-lg leading-none">Bellberry Square</p>
        <MusicControls className="music-player-popover" />
      </PopoverContent>
    </Popover>
  </>
);

export default MusicPlayer;
