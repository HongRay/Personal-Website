/**
 * Plays the realm's sound files (public/audio, credits beside them).
 * Nothing is downloaded and nothing is heard until the visitor switches sound on.
 */
interface Sound {
  files: readonly string[];
  /** How loud it sits in the mix, 0 to 1. */
  volume: number;
  /** Random pitch and volume change per play, so repeats differ. Tunes and timed sounds keep it small. */
  vary?: number;
}

const SOUNDS = {
  spark: { files: ['spark'], volume: 0.22, vary: 0.12 },
  poof: { files: ['poof'], volume: 0.3, vary: 0.1 },
  slime: { files: ['slime-1', 'slime-2'], volume: 0.6, vary: 0.1 },
  slimePop: { files: ['slime-pop'], volume: 0.4, vary: 0.05 },
  slimeLand: { files: ['slime-land'], volume: 0.6, vary: 0.08 },
  slimeGrow: { files: ['slime-grow'], volume: 0.35 },
  slimeShrink: { files: ['slime-shrink'], volume: 0.35 },
  fanfare: { files: ['fanfare'], volume: 0.35, vary: 0 },
  gong: { files: ['gong'], volume: 0.85, vary: 0.015 },
  chestOpen: { files: ['chest-open'], volume: 0.7, vary: 0 },
  chestCollect: { files: ['chest-collect'], volume: 0.3, vary: 0 },
  sunrise: { files: ['sunrise'], volume: 0.35, vary: 0 },
  nightfall: { files: ['nightfall'], volume: 0.4, vary: 0 },
  frog: { files: ['frog'], volume: 0.45, vary: 0.08 },
  splash: { files: ['splash'], volume: 0.75, vary: 0.08 },
  radarPing: { files: ['radar-ping'], volume: 0.32, vary: 0 },
  jammer: { files: ['jammer'], volume: 0.35 },
  ticker: { files: ['ticker'], volume: 0.25 },
  marketBell: { files: ['market-bell'], volume: 0.5, vary: 0.01 },
  schoolBell: { files: ['school-bell'], volume: 0.6, vary: 0.01 },
  anvil: { files: ['anvil'], volume: 0.5 },
  knock: { files: ['knock'], volume: 0.75, vary: 0.05 },
  portal: { files: ['portal'], volume: 0.45 },
  mana: { files: ['mana'], volume: 0.4, vary: 0.01 },
  fireFlare: { files: ['fire-flare'], volume: 0.5, vary: 0.08 },
  fireworkLaunch: { files: ['firework-launch'], volume: 0.13, vary: 0.05 },
  fireworkBang: { files: ['firework-1', 'firework-2'], volume: 0.75, vary: 0.08 },
  meteorFall: { files: ['meteor-fall'], volume: 0.45, vary: 0.02 },
  meteorHit: { files: ['meteor-hit'], volume: 0.95, vary: 0.05 },
  thunder: { files: ['thunder-1', 'thunder-2'], volume: 0.95, vary: 0.06 },
  iceGrow: { files: ['ice-grow'], volume: 0.6, vary: 0.02 },
  iceShatter: { files: ['ice-shatter'], volume: 0.7 },
  lowGravity: { files: ['low-gravity'], volume: 0.4, vary: 0 },
  birds: { files: ['birds'], volume: 0.4, vary: 0.03 },
} as const satisfies Record<string, Sound>;

/** `period` is the repeating part of the file, which runs a little longer so mp3 padding is never heard. */
const LOOPS = {
  rain: { file: 'rain-loop', volume: 0.4, period: 7 },
  snow: { file: 'snow-loop', volume: 0.35, period: 8 },
} as const;

/** Background music. It sits under the effects, and starts over once its closing fade has gone quiet. */
const MUSIC = { file: 'bellberry-square', loudest: 0.64, end: 118.2, fadeIn: 1.5 };
export const MUSIC_SECONDS = MUSIC.end;
const VOLUME_KEY = 'realm-music-volume';
const EFFECTS_KEY = 'realm-effects-volume';
/** How far the effects slider turns the whole mix above its own levels. The default sits at those levels. */
const EFFECTS_LOUDEST = 2;
const DEFAULT_VOLUME = 0.7;

export type SoundName = keyof typeof SOUNDS;
export type LoopName = keyof typeof LOOPS;

export interface PlayOptions {
  /** -1 is hard left, 1 is hard right. */
  pan?: number;
  /** Playback speed, which also shifts the pitch. */
  rate?: number;
  volume?: number;
}

interface Voice { source: AudioBufferSourceNode; gain: GainNode }

const MAX_VOICES = 18;
const DEFAULT_VARY = 0.04;
const LOOP_START = 0.1;
/** Matches how the falling rain and snow thin in and out on screen. */
const LOOP_FADE_IN = 1.5;
const LOOP_FADE_OUT = 2;

let context: AudioContext | null = null;
/** Where the music joins the mix. The effects pass through their own volume first. */
let mix: AudioNode | null = null;
let input: GainNode | null = null;
let enabled = false;
let music: { player: HTMLAudioElement; gain: GainNode } | null = null;
/** What the visitor asked for. The player itself also stops when sound is off or the tab is hidden. */
let musicPaused = false;
let musicVolume = savedVolume(VOLUME_KEY);
let effectsVolume = savedVolume(EFFECTS_KEY);
const musicListeners = new Set<() => void>();
const buffers = new Map<string, AudioBuffer>();
const loading = new Set<string>();
const turns = new Map<SoundName, number>();
let voices: Voice[] = [];
/** The weather in progress. It is remembered while sound is off, so switching on mid-shower works. */
let bed: { name: LoopName; endsAt: number; voice: Voice | null } | null = null;

export function setSound(on: boolean) {
  enabled = on;
  if (on) {
    context ??= createContext();
    music ??= createMusic(context);
    if (!musicPaused) fadeMusic(musicGain(), MUSIC.fadeIn);
    wakeContext();
    void loadAll();
    startBed();
  } else if (context) {
    for (const voice of voices) release(voice, 0.05);
    if (bed) bed.voice = null;
    fadeMusic(0, 0.05);
    setTimeout(wakeContext, 120);
  }
}

export function play(name: SoundName, { pan = 0, rate = 1, volume = 1 }: PlayOptions = {}) {
  if (!enabled || !context || document.hidden) return;
  const sound: Sound = SOUNDS[name];
  const turn = turns.get(name) ?? 0;
  turns.set(name, turn + 1);
  const buffer = buffers.get(sound.files[turn % sound.files.length]);
  if (!buffer) return;
  const vary = sound.vary ?? DEFAULT_VARY;
  const wobble = () => 1 + (Math.random() * 2 - 1) * vary;
  const voice = startVoice(buffer, sound.volume * volume * wobble(), pan);
  voice.source.playbackRate.value = rate * wobble();
  voice.source.start();
}

/** Fades a looping bed in, holds it, and fades it out again by the time the seconds are up. */
export function playLoop(name: LoopName, seconds: number) {
  if (bed?.voice) release(bed.voice, bed.name === name ? 0.3 : 0.8);
  bed = { name, endsAt: performance.now() + seconds * 1000, voice: null };
  startBed();
}

export function stopLoop() {
  if (bed?.voice) release(bed.voice, 0.3);
  bed = null;
}

function createContext() {
  const made = new AudioContext();
  const limiter = made.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;
  // The limiter adds make-up gain of its own, so the master sits after it to pull that back.
  const master = made.createGain();
  master.gain.value = 0.85;
  limiter.connect(master).connect(made.destination);
  mix = limiter;
  input = made.createGain();
  input.gain.value = effectsGain();
  input.connect(limiter);
  document.addEventListener('visibilitychange', wakeContext);
  return made;
}

function savedVolume(key: string) {
  try {
    const saved = localStorage.getItem(key);
    const volume = saved === null ? NaN : Number(saved);
    return volume >= 0 && volume <= 1 ? volume : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

export const getMusic = () => ({ paused: musicPaused, volume: musicVolume, seconds: music?.player.currentTime ?? 0 });

/** Pauses the music alone. Effects carry on. */
export function setMusicPaused(paused: boolean) {
  musicPaused = paused;
  tellListeners();
  if (!enabled) return;
  fadeMusic(paused ? 0 : musicGain(), paused ? 0.05 : 0.3);
  if (paused) setTimeout(wakeContext, 120);
  else wakeContext();
}

/** Takes the slider position, 0 to 1. */
export function setMusicVolume(volume: number) {
  musicVolume = volume;
  tellListeners();
  if (enabled && !musicPaused) fadeMusic(musicGain(), 0.05);
  saveVolume(VOLUME_KEY, volume);
}

export const getEffectsVolume = () => effectsVolume;

/** Takes the slider position, 0 to 1. */
export function setEffectsVolume(volume: number) {
  effectsVolume = volume;
  if (context) input?.gain.setTargetAtTime(effectsGain(), context.currentTime, 0.02);
  tellListeners();
  saveVolume(EFFECTS_KEY, volume);
}

function effectsGain() {
  return EFFECTS_LOUDEST * effectsVolume ** 2;
}

function saveVolume(key: string, volume: number) {
  try {
    localStorage.setItem(key, String(volume));
  } catch {
    // The setting just lasts for this visit.
  }
}

export function seekMusic(seconds: number) {
  if (!music) return;
  music.player.currentTime = seconds;
  tellListeners();
}

/** Calls back on every change, and a few times a second while the music plays. Returns a function that stops it. */
export function watchMusic(listener: () => void) {
  musicListeners.add(listener);
  return () => { musicListeners.delete(listener); };
}

function tellListeners() {
  for (const listener of musicListeners) listener();
}

/** Ears judge loudness on a curve, so the slider follows one too. */
function musicGain() {
  return MUSIC.loudest * musicVolume ** 2;
}

/** Streams the music, since a whole song held in memory is far larger than its file. */
function createMusic(made: AudioContext) {
  const player = new Audio(`${import.meta.env.BASE_URL}audio/${MUSIC.file}.mp3`);
  player.loop = true;
  player.addEventListener('timeupdate', () => {
    if (player.currentTime >= MUSIC.end) player.currentTime = 0;
    tellListeners();
  });
  const gain = made.createGain();
  gain.gain.value = 0;
  made.createMediaElementSource(player).connect(gain).connect(mix!);
  return { player, gain };
}

function fadeMusic(volume: number, seconds: number) {
  if (!music || !context) return;
  const level = music.gain.gain;
  const current = level.value;
  level.cancelScheduledValues(context.currentTime);
  level.setValueAtTime(current, context.currentTime);
  level.linearRampToValueAtTime(volume, context.currentTime + seconds);
}

/** The context and the music only run while sound is on and the tab can be seen. */
function wakeContext() {
  const awake = enabled && !document.hidden;
  const change = awake ? context?.resume() : context?.suspend();
  change?.catch(() => {});
  if (awake && !musicPaused) music?.player.play().catch(() => {});
  else music?.player.pause();
}

async function loadAll() {
  const files = [...Object.values(SOUNDS).flatMap((sound) => [...sound.files]), ...Object.values(LOOPS).map((loop) => loop.file)];
  await Promise.all(files.map(load));
  startBed();
}

/** A file that fails stays silent, and is tried again the next time sound is switched on. */
async function load(file: string) {
  if (!context || buffers.has(file) || loading.has(file)) return;
  loading.add(file);
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}audio/${file}.mp3`);
    if (response.ok) buffers.set(file, await context.decodeAudioData(await response.arrayBuffer()));
  } catch {
    // No sound is better than a broken page.
  } finally {
    loading.delete(file);
  }
}

/** Wires up a voice, dropping the oldest one-shot when too many overlap. The caller starts it. */
function startVoice(buffer: AudioBuffer, volume: number, pan = 0): Voice {
  if (voices.length >= MAX_VOICES) {
    const oldest = voices.find((voice) => voice !== bed?.voice);
    if (oldest) release(oldest, 0.05);
  }
  const source = context!.createBufferSource();
  source.buffer = buffer;
  const gain = context!.createGain();
  gain.gain.value = volume;
  const panner = context!.createStereoPanner();
  panner.pan.value = Math.max(-1, Math.min(1, pan));
  source.connect(gain).connect(panner).connect(input!);
  const voice = { source, gain };
  voices.push(voice);
  source.onended = () => {
    voices = voices.filter((other) => other !== voice);
    panner.disconnect();
  };
  return voice;
}

function release(voice: Voice, seconds: number) {
  const now = context!.currentTime;
  const level = voice.gain.gain;
  const current = level.value;
  level.cancelScheduledValues(now);
  level.setValueAtTime(current, now);
  level.linearRampToValueAtTime(0, now + seconds);
  voice.source.stop(now + seconds);
  voices = voices.filter((other) => other !== voice);
}

function startBed() {
  if (!enabled || !context || !bed || bed.voice) return;
  const { file, volume, period } = LOOPS[bed.name];
  const buffer = buffers.get(file);
  const seconds = (bed.endsAt - performance.now()) / 1000;
  if (!buffer || seconds < LOOP_FADE_OUT) return;
  const voice = startVoice(buffer, 0);
  const now = context.currentTime;
  const fadeOut = Math.max(now + 0.1, now + seconds - LOOP_FADE_OUT);
  const fadeIn = Math.min(now + LOOP_FADE_IN, fadeOut);
  voice.gain.gain.setValueAtTime(0, now);
  voice.gain.gain.linearRampToValueAtTime(volume, fadeIn);
  voice.gain.gain.setValueAtTime(volume, fadeOut);
  voice.gain.gain.linearRampToValueAtTime(0, now + seconds);
  Object.assign(voice.source, { loop: true, loopStart: LOOP_START, loopEnd: LOOP_START + period });
  voice.source.start(now, LOOP_START);
  voice.source.stop(now + seconds);
  bed.voice = voice;
}
