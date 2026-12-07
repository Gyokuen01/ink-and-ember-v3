// INK & EMBER — tiny synthesized sounds. WebAudio oscillators only: no audio
// files, no network. Everything here is original and generated at run time.

let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (audioContext) return audioContext;
  const Ctor = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

function tone(freq, startAt, duration, type = 'sine', volume = 0.08) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startAt);
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + duration + 0.05);
}

/** A soft click for walking and selecting. */
export function playClick() {
  tone(620, 0, 0.09, 'triangle', 0.05);
}

/** A bright chime for picking something up. */
export function playPickup() {
  tone(880, 0, 0.16, 'sine', 0.07);
  tone(1318, 0.08, 0.2, 'sine', 0.05);
}

/** A low thunk for a locked door or a wrong pairing. */
export function playThunk() {
  tone(140, 0, 0.14, 'square', 0.05);
}

/** A rising arpeggio for the win. */
export function playWin() {
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((freq, i) => tone(freq, i * 0.12, 0.5, 'sine', 0.07));
}

/** A short typewriter tick while dialogue prints. */
export function playTick() {
  tone(980, 0, 0.03, 'square', 0.015);
}
