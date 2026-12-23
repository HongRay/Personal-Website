/** Small synthesised blips. Silent until the visitor switches sound on. */
let context: AudioContext | null = null;
let enabled = false;

export function setSound(on: boolean) {
  enabled = on;
  if (on) {
    context ??= new AudioContext();
    void context.resume();
  }
}

export function tone(frequency: number, length = 0.15, type: OscillatorType = 'square', slideTo = frequency, volume = 0.05) {
  if (!enabled || !context) return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + length);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + length);
}
